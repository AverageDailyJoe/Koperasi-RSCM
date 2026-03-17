import { useState, useEffect, useCallback } from "react";
import axios from "axios";

// Tambahkan token JWT ke setiap request secara otomatis
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

/**
 * useSimpanan — hook untuk semua operasi simpanan anggota
 *
 * @param {string} noAnggota  - MongoDB ObjectId anggota yang login
 *
 * Ekspor:
 *   simpanan        - { saldoPokok, saldoWajib, saldoSukarela, saldoTotal }
 *   transaksi       - array riwayat transaksi
 *   pagination      - { total, page, limit, totalPages }
 *   loading         - boolean loading global
 *   loadingSetor    - boolean loading submit setor
 *   loadingTarik    - boolean loading submit tarik
 *   error           - string error terakhir
 *   fetchSimpanan   - () => void   — refresh ringkasan saldo
 *   fetchRiwayat    - (params) => void — refresh riwayat (opsional filter)
 *   setor           - (payload) => Promise<{ success, message }>
 *   tarik           - (payload) => Promise<{ success, message }>
 */
export function useSimpanan(noAnggota) {
  const [simpanan, setSimpanan] = useState(null);
  const [transaksi, setTransaksi] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [loadingSetor, setLoadingSetor] = useState(false);
  const [loadingTarik, setLoadingTarik] = useState(false);
  const [error, setError] = useState(null);

  // ── Ambil ringkasan saldo ──────────────────────────────────────────────
  const fetchSimpanan = useCallback(async () => {
    if (!noAnggota) return;
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get(`${BASE_URL}/simpanan/${noAnggota}`);
      setSimpanan(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data simpanan");
    } finally {
      setLoading(false);
    }
  }, [noAnggota]);

  // ── Ambil riwayat transaksi ───────────────────────────────────────────
  const fetchRiwayat = useCallback(
    async ({ page = 1, limit = 20, tipe, jenis } = {}) => {
      if (!noAnggota) return;
      try {
        setLoading(true);
        setError(null);
        const params = { page, limit };
        if (tipe) params.tipe = tipe;
        if (jenis) params.jenis = jenis;

        const { data } = await axios.get(
          `${BASE_URL}/simpanan/${noAnggota}/riwayat`,
          { params }
        );
        setTransaksi(data.data);
        setPagination(data.pagination);
      } catch (err) {
        setError(err.response?.data?.message || "Gagal mengambil riwayat");
      } finally {
        setLoading(false);
      }
    },
    [noAnggota]
  );

  // ── Setor simpanan ────────────────────────────────────────────────────
  const setor = useCallback(
    async ({ jenis, jumlah, keterangan }) => {
      try {
        setLoadingSetor(true);
        setError(null);
        const { data } = await axios.post(
          `${BASE_URL}/simpanan/${noAnggota}/setor`,
          { jenis, jumlah, keterangan }
        );
        // Refresh data setelah transaksi berhasil
        await Promise.all([fetchSimpanan(), fetchRiwayat()]);
        return { success: true, message: data.message };
      } catch (err) {
        const msg = err.response?.data?.message || "Gagal menyetor simpanan";
        setError(msg);
        return { success: false, message: msg };
      } finally {
        setLoadingSetor(false);
      }
    },
    [noAnggota, fetchSimpanan, fetchRiwayat]
  );

  // ── Tarik simpanan ────────────────────────────────────────────────────
  const tarik = useCallback(
    async ({ jumlah, keterangan }) => {
      try {
        setLoadingTarik(true);
        setError(null);
        const { data } = await axios.post(
          `${BASE_URL}/simpanan/${noAnggota}/tarik`,
          { jumlah, keterangan }
        );
        await Promise.all([fetchSimpanan(), fetchRiwayat()]);
        return { success: true, message: data.message };
      } catch (err) {
        const msg = err.response?.data?.message || "Gagal menarik simpanan";
        setError(msg);
        return { success: false, message: msg };
      } finally {
        setLoadingTarik(false);
      }
    },
    [noAnggota, fetchSimpanan, fetchRiwayat]
  );

  // ── Fetch awal ────────────────────────────────────────────────────────
  // Fetch awal - guard: jangan fetch kalau noAnggota belum ada
  useEffect(() => {
    if (!noAnggota) {
      console.warn('[useSimpanan] noAnggota undefined. Pastikan prop noAnggota diteruskan: <Simpanan noAnggota={user._id} />');
      return;
    }
    fetchSimpanan();
    fetchRiwayat();
  }, [noAnggota, fetchSimpanan, fetchRiwayat]);

  return {
    simpanan,
    transaksi,
    pagination,
    loading,
    loadingSetor,
    loadingTarik,
    error,
    fetchSimpanan,
    fetchRiwayat,
    setor,
    tarik,
  };
}