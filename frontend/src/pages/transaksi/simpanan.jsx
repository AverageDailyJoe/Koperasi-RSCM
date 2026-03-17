import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { useState, useEffect, useContext } from "react";
import { UserContext } from "@/contexts/UserContext";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet,
  TrendingUp,
  TrendingDown,
  History,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useSimpanan } from "@/hooks/useSimpanan";

// ─── Toast kecil (bisa diganti library toast kalau sudah ada) ─────────────────
function Toast({ type, message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  const isSuccess = type === "success";
  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium transition-all
        ${isSuccess ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}
    >
      {isSuccess ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

// ─── Format rupiah ────────────────────────────────────────────────────────────
const formatDisplay = (value) => {
  if (!value) return "";
  return value.toString().replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

// ─────────────────────────────────────────────────────────────────────────────
// KOMPONEN UTAMA — tidak perlu prop, ambil noAnggota langsung dari UserContext
// Cara pakai: <Simpanan />
// ─────────────────────────────────────────────────────────────────────────────

// NativeSelect — tidak bergantung pada Radix/shadcn Select
function NativeSelect({ value, onChange, placeholder, children, className = "" }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={[
          "w-full appearance-none rounded-md border border-input bg-background px-3 py-2 text-sm",
          "ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50 pr-8",
          !value ? "text-muted-foreground" : "text-foreground",
          className,
        ].join(" ")}
      >
        <option value="" disabled hidden>{placeholder}</option>
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
        <svg className="h-4 w-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

export default function Simpanan() {
  const { user } = useContext(UserContext);
  const noAnggota = user?.noAnggota;
  console.log("=== DEBUG USER ===", {
  userContext: user,
  noAnggota: noAnggota,
  localStorage: {
    noAnggota: localStorage.getItem("noAnggota"),
    username: localStorage.getItem("username"),
    token: localStorage.getItem("token"),
  }
});
  const {
    simpanan,
    transaksi,
    pagination,
    loading,
    loadingSetor,
    loadingTarik,
    error: apiError,
    fetchRiwayat,
    setor,
    tarik,
  } = useSimpanan(noAnggota);

  // ── State form setor ────────────────────────────────────────────────────────
  const [formSetor, setFormSetor] = useState({
    jenis: "",
    jumlah: "",
    jumlahDisplay: "",
    keterangan: "",
  });

  // ── State form tarik ────────────────────────────────────────────────────────
  const [formTarik, setFormTarik] = useState({
    jumlah: "",
    jumlahDisplay: "",
    keterangan: "",
  });

  // ── Toast state ─────────────────────────────────────────────────────────────
  const [toast, setToast] = useState(null); // { type, message }

  const showToast = (type, message) => setToast({ type, message });

  // ── Filter riwayat ──────────────────────────────────────────────────────────
  const [filterTipe, setFilterTipe] = useState("");
  const [filterJenis, setFilterJenis] = useState("");

  // ── Computed dari state simpanan ────────────────────────────────────────────
  const saldoPokok = simpanan?.saldoPokok ?? 0;
  const saldoWajib = simpanan?.saldoWajib ?? 0;
  const saldoSukarela = simpanan?.saldoSukarela ?? 0;
  const saldoTotal = simpanan?.saldoTotal ?? (saldoPokok + saldoWajib + saldoSukarela);

  // ── Helper input number ─────────────────────────────────────────────────────
  const handleNumberInput = (e, setForm, form) => {
    const value = e.target.value.replace(/\D/g, "");
    setForm({ ...form, jumlah: value, jumlahDisplay: formatDisplay(value) });
  };

  // ── Handler Setor ───────────────────────────────────────────────────────────
  const handleSetor = async (e) => {
    e.preventDefault();
    if (!formSetor.jenis || !formSetor.jumlah) {
      showToast("error", "Mohon lengkapi jenis simpanan dan nominal!");
      return;
    }

    const jenisCapital = formSetor.jenis.charAt(0).toUpperCase() + formSetor.jenis.slice(1);
    const result = await setor({
      jenis: jenisCapital,
      jumlah: Number(formSetor.jumlah),
      keterangan: formSetor.keterangan,
    });

    showToast(result.success ? "success" : "error", result.message);
    if (result.success) {
      setFormSetor({ jenis: "", jumlah: "", jumlahDisplay: "", keterangan: "" });
    }
  };

  // ── Handler Tarik ───────────────────────────────────────────────────────────
  const handleTarik = async (e) => {
    e.preventDefault();
    if (!formTarik.jumlah) {
      showToast("error", "Mohon masukkan nominal penarikan!");
      return;
    }

    const result = await tarik({
      jumlah: Number(formTarik.jumlah),
      keterangan: formTarik.keterangan,
    });

    showToast(result.success ? "success" : "error", result.message);
    if (result.success) {
      setFormTarik({ jumlah: "", jumlahDisplay: "", keterangan: "" });
    }
  };

  // ── Handler filter riwayat ──────────────────────────────────────────────────
  const handleFilter = (page = 1) => {
    fetchRiwayat({
      page,
      tipe: filterTipe || undefined,
      jenis: filterJenis || undefined,
    });
  };

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Toast */}
      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}

      <h1 className="text-3xl font-bold mb-6">Simpanan Anggota</h1>

      {/* Error global */}
      {apiError && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {apiError}
        </div>
      )}

      {/* ── Statistik Card ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Saldo total */}
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Saldo Total</p>
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin mt-2" />
                ) : (
                  <p className="text-2xl font-bold mt-1">
                    Rp {saldoTotal.toLocaleString("id-ID")}
                  </p>
                )}
              </div>
              <Wallet className="w-10 h-10 opacity-80" />
            </div>
          </CardContent>
        </Card>

        {/* Total setoran dari riwayat */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Setoran</p>
                <p className="text-xl font-bold text-green-600 mt-1">
                  Rp{" "}
                  {transaksi
                    .filter((t) => t.tipe === "setor")
                    .reduce((s, t) => s + t.jumlah, 0)
                    .toLocaleString("id-ID")}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        {/* Total penarikan dari riwayat */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Penarikan</p>
                <p className="text-xl font-bold text-red-600 mt-1">
                  Rp{" "}
                  {transaksi
                    .filter((t) => t.tipe === "tarik")
                    .reduce((s, t) => s + t.jumlah, 0)
                    .toLocaleString("id-ID")}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        {/* Detail per jenis */}
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-gray-600">Detail Simpanan:</p>
            <div className="space-y-1 mt-2">
              <p className="text-sm">
                <span className="font-semibold">Pokok:</span> Rp{" "}
                {saldoPokok.toLocaleString("id-ID")}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Wajib:</span> Rp{" "}
                {saldoWajib.toLocaleString("id-ID")}
              </p>
              <p className="text-sm">
                <span className="font-semibold text-green-600">Sukarela:</span>{" "}
                Rp {saldoSukarela.toLocaleString("id-ID")}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────────── */}
      <Tabs defaultValue="setor">
        <TabsList className="mb-4">
          <TabsTrigger value="setor" className="flex items-center gap-2">
            <ArrowUpCircle className="w-4 h-4" />
            Setor Simpanan
          </TabsTrigger>
          <TabsTrigger value="tarik" className="flex items-center gap-2">
            <ArrowDownCircle className="w-4 h-4" />
            Tarik Simpanan
          </TabsTrigger>
          <TabsTrigger value="riwayat" className="flex items-center gap-2">
            <History className="w-4 h-4" />
            Riwayat Simpanan
          </TabsTrigger>
        </TabsList>

        {/* ══ TAB SETOR ══ */}
        <TabsContent value="setor">
          <Card>
            <CardHeader>
              <CardTitle>Setor Simpanan</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSetor} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Jenis Simpanan <span className="text-red-500">*</span>
                  </label>
                  <NativeSelect
                    value={formSetor.jenis}
                    onChange={(value) => setFormSetor({ ...formSetor, jenis: value })}
                    placeholder="Pilih jenis simpanan"
                  >
                    <option value="pokok">Simpanan Pokok</option>
                    <option value="wajib">Simpanan Wajib</option>
                    <option value="sukarela">Simpanan Sukarela</option>
                  </NativeSelect>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Nominal Setor (Rp) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="Contoh: 100.000"
                    type="text"
                    value={formSetor.jumlahDisplay}
                    onChange={(e) => handleNumberInput(e, setFormSetor, formSetor)}
                  />
                  <p className="text-xs text-gray-500 mt-1">Minimal Rp 10.000</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Keterangan (Opsional)
                  </label>
                  <Input
                    placeholder="Tambahkan keterangan..."
                    value={formSetor.keterangan}
                    onChange={(e) =>
                      setFormSetor({ ...formSetor, keterangan: e.target.value })
                    }
                  />
                </div>

                <div className="bg-blue-50 p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">📝 Informasi Jenis Simpanan:</p>
                  <ul className="space-y-1 text-gray-700">
                    <li>• <strong>Pokok:</strong> Dibayar 1x saat jadi anggota (tidak bisa ditarik)</li>
                    <li>• <strong>Wajib:</strong> Rutin tiap bulan (tidak bisa ditarik)</li>
                    <li>• <strong>Sukarela:</strong> Kapan saja & bisa ditarik</li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 flex items-center justify-center gap-2"
                  disabled={loadingSetor}
                >
                  {loadingSetor ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowUpCircle className="w-4 h-4" />
                  )}
                  {loadingSetor ? "Memproses..." : "Setor Simpanan"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ══ TAB TARIK ══ */}
        <TabsContent value="tarik">
          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">Tarik Simpanan</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleTarik} className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                  <p className="text-sm font-semibold text-yellow-800 mb-2">⚠️ Penting:</p>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Hanya simpanan <strong>sukarela</strong> yang bisa ditarik</li>
                    <li>
                      • Saldo sukarela tersedia:{" "}
                      <strong>Rp {saldoSukarela.toLocaleString("id-ID")}</strong>
                    </li>
                    <li>• Simpanan pokok & wajib tidak bisa ditarik</li>
                  </ul>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Nominal Tarik (Rp) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="Contoh: 200.000"
                    type="text"
                    value={formTarik.jumlahDisplay}
                    onChange={(e) => handleNumberInput(e, setFormTarik, formTarik)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimal Rp 50.000 | Maksimal Rp {saldoSukarela.toLocaleString("id-ID")}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Alasan Penarikan (Opsional)
                  </label>
                  <Input
                    placeholder="Keperluan apa..."
                    value={formTarik.keterangan}
                    onChange={(e) =>
                      setFormTarik({ ...formTarik, keterangan: e.target.value })
                    }
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 flex items-center justify-center gap-2"
                  disabled={loadingTarik || saldoSukarela <= 0}
                >
                  {loadingTarik ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowDownCircle className="w-4 h-4" />
                  )}
                  {loadingTarik ? "Memproses..." : "Tarik Dana"}
                </Button>

                {saldoSukarela <= 0 && (
                  <p className="text-sm text-red-600 text-center">
                    Saldo simpanan sukarela tidak mencukupi
                  </p>
                )}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ══ TAB RIWAYAT ══ */}
        <TabsContent value="riwayat">
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Simpanan</CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Total {pagination.total} transaksi
              </p>

              {/* Filter */}
              <div className="flex flex-wrap gap-3 mt-3">
                <NativeSelect
                  value={filterTipe}
                  onChange={(v) => setFilterTipe(v === "semua" ? "" : v)}
                  placeholder="Semua tipe"
                  className="w-36"
                >
                  <option value="semua">Semua tipe</option>
                  <option value="setor">Setor</option>
                  <option value="tarik">Tarik</option>
                </NativeSelect>

                <NativeSelect
                  value={filterJenis}
                  onChange={(v) => setFilterJenis(v === "semua" ? "" : v)}
                  placeholder="Semua jenis"
                  className="w-40"
                >
                  <option value="semua">Semua jenis</option>
                  <option value="Pokok">Pokok</option>
                  <option value="Wajib">Wajib</option>
                  <option value="Sukarela">Sukarela</option>
                </NativeSelect>

                <Button variant="outline" onClick={() => handleFilter(1)} disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Filter"}
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="p-3 border text-left">Tanggal</th>
                          <th className="p-3 border text-center">Tipe</th>
                          <th className="p-3 border text-left">Jenis</th>
                          <th className="p-3 border text-right">Jumlah</th>
                          <th className="p-3 border text-right">Saldo Akhir</th>
                          <th className="p-3 border text-left">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transaksi.map((t) => (
                          <tr key={t._id} className="hover:bg-gray-50">
                            <td className="p-3 border text-sm">
                              {new Date(t.tanggal).toLocaleDateString("id-ID", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td className="p-3 border text-center">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${
                                  t.tipe === "setor"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {t.tipe === "setor" ? (
                                  <><ArrowUpCircle className="w-3 h-3" /> Setor</>
                                ) : (
                                  <><ArrowDownCircle className="w-3 h-3" /> Tarik</>
                                )}
                              </span>
                            </td>
                            <td className="p-3 border">
                              <span
                                className={`px-2 py-1 rounded text-xs font-semibold ${
                                  t.jenis === "Pokok"
                                    ? "bg-purple-100 text-purple-800"
                                    : t.jenis === "Wajib"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-emerald-100 text-emerald-800"
                                }`}
                              >
                                {t.jenis}
                              </span>
                            </td>
                            <td
                              className={`p-3 border text-right font-semibold ${
                                t.tipe === "setor" ? "text-green-600" : "text-red-600"
                              }`}
                            >
                              {t.tipe === "setor" ? "+" : "-"} Rp{" "}
                              {t.jumlah.toLocaleString("id-ID")}
                            </td>
                            <td className="p-3 border text-right font-semibold">
                              Rp {t.saldo.toLocaleString("id-ID")}
                            </td>
                            <td className="p-3 border text-sm text-gray-600">
                              {t.keterangan}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {transaksi.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Belum ada riwayat transaksi</p>
                    </div>
                  )}

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page <= 1}
                        onClick={() => handleFilter(pagination.page - 1)}
                      >
                        ← Prev
                      </Button>
                      <span className="text-sm text-gray-600">
                        Halaman {pagination.page} / {pagination.totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => handleFilter(pagination.page + 1)}
                      >
                        Next →
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}