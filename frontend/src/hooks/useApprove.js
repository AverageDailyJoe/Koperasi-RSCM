import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * useAdminPinjaman — hook untuk halaman admin persetujuan pinjaman
 */
export function useApprove() {
  const [pinjaman, setPinjaman] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [loadingAksi, setLoadingAksi] = useState(false);
  const [error, setError] = useState(null);

  // ── Ambil semua pinjaman (dengan filter status) ───────────────────────
  const fetchSemua = useCallback(async ({ status = "", page = 1, limit = 20 } = {}) => {
    try {
      setLoading(true);
      setError(null);
      const params = { page, limit };
      if (status) params.status = status;
      const { data } = await axios.get(`${BASE_URL}/pinjaman/admin/semua`, { params });
      setPinjaman(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data pinjaman");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Update status (setujui / tolak / lunas) ───────────────────────────
  const updateStatus = useCallback(async (pinjamanId, { status, catatanAdmin }) => {
    try {
      setLoadingAksi(true);
      setError(null);
      const { data } = await axios.patch(
        `${BASE_URL}/pinjaman/admin/${pinjamanId}/status`,
        { status, catatanAdmin }
      );
      // Refresh list setelah aksi
      await fetchSemua();
      return { success: true, message: data.message };
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal update status pinjaman";
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoadingAksi(false);
    }
  }, [fetchSemua]);

  useEffect(() => {
    fetchSemua();
  }, [fetchSemua]);

  // Statistik ringkas
  const stats = {
    total: pinjaman.length,
    menunggu: pinjaman.filter((p) => p.status === "Menunggu Persetujuan").length,
    disetujui: pinjaman.filter((p) => p.status === "Disetujui").length,
    ditolak: pinjaman.filter((p) => p.status === "Ditolak").length,
    lunas: pinjaman.filter((p) => p.status === "Lunas").length,
  };

  return { pinjaman, pagination, loading, loadingAksi, error, stats, fetchSemua, updateStatus };
}