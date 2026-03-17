import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function usePinjaman(noAnggota) {
  const [pinjaman, setPinjaman] = useState([]);
  const [detail, setDetail] = useState(null); // { pinjaman, cicilan }
  const [loading, setLoading] = useState(false);
  const [loadingAjukan, setLoadingAjukan] = useState(false);
  const [loadingBayar, setLoadingBayar] = useState(false);
  const [error, setError] = useState(null);

  // ── Fetch semua pinjaman anggota ────────────────────────────────────────────
  const fetchPinjaman = useCallback(async () => {
    if (!noAnggota) return;
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get(`${BASE_URL}/pinjaman/${noAnggota}`);
      setPinjaman(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data pinjaman");
    } finally {
      setLoading(false);
    }
  }, [noAnggota]);

  // ── Fetch detail pinjaman + cicilan ─────────────────────────────────────────
  const fetchDetail = useCallback(async (pinjamanId) => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${BASE_URL}/pinjaman/detail/${pinjamanId}`);
      setDetail(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil detail pinjaman");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Ajukan pinjaman ─────────────────────────────────────────────────────────
  const ajukan = useCallback(async ({ jumlah, tenor, tujuan, bungaPerBulan = 1 }) => {
    try {
      setLoadingAjukan(true);
      setError(null);
      const { data } = await axios.post(`${BASE_URL}/pinjaman/${noAnggota}/ajukan`, {
        jumlah, tenor, tujuan, bungaPerBulan,
      });
      await fetchPinjaman();
      return { success: true, message: data.message };
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal mengajukan pinjaman";
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoadingAjukan(false);
    }
  }, [noAnggota, fetchPinjaman]);

  // ── Bayar cicilan ───────────────────────────────────────────────────────────
  const bayar = useCallback(async (pinjamanId, { keterangan, dicatatOleh } = {}) => {
    try {
      setLoadingBayar(true);
      setError(null);
      const { data } = await axios.post(`${BASE_URL}/pinjaman/${pinjamanId}/bayar`, {
        keterangan, dicatatOleh,
      });
      await fetchPinjaman();
      if (detail?.pinjaman?._id === pinjamanId) await fetchDetail(pinjamanId);
      return { success: true, message: data.message };
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal mencatat pembayaran";
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoadingBayar(false);
    }
  }, [fetchPinjaman, fetchDetail, detail]);

  useEffect(() => {
    if (!noAnggota) {
      console.warn("[usePinjaman] noAnggota undefined");
      return;
    }
    fetchPinjaman();
  }, [noAnggota, fetchPinjaman]);

  return {
    pinjaman, detail, loading, loadingAjukan, loadingBayar, error,
    fetchPinjaman, fetchDetail, ajukan, bayar,
  };
}