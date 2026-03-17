import { useState, useContext } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserContext } from "@/contexts/UserContext";
import { useApprove } from "@/hooks/useApprove";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ type, message, onClose }) {
  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium
      ${type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}
    >
      {type === "success" ? (
        <CheckCircle2 className="w-4 h-4" />
      ) : (
        <AlertCircle className="w-4 h-4" />
      )}
      {message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">
        ✕
      </button>
    </div>
  );
}

// ── Format rupiah ─────────────────────────────────────────────────────────────
const formatRp = (val) => `Rp ${Number(val || 0).toLocaleString("id-ID")}`;

// ── Badge status ──────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  "Menunggu Persetujuan": {
    color: "bg-yellow-100 text-yellow-700 border-yellow-200",
    icon: Clock,
  },
  Disetujui: {
    color: "bg-green-100 text-green-700 border-green-200",
    icon: BadgeCheck,
  },
  Ditolak: { color: "bg-red-100 text-red-700 border-red-200", icon: XCircle },
  Lunas: {
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: CheckCircle2,
  },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG["Menunggu Persetujuan"];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border ${cfg.color}`}
    >
      <Icon className="w-3 h-3" /> {status}
    </span>
  );
}

// ── Modal konfirmasi aksi ─────────────────────────────────────────────────────
function ModalAksi({ item, aksi, onConfirm, onCancel, loading }) {
  const [catatan, setCatatan] = useState("");
  const isSetujui = aksi === "Disetujui";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-4">
        <div className="flex items-center gap-3">
          {isSetujui ? (
            <BadgeCheck className="w-6 h-6 text-green-600" />
          ) : (
            <XCircle className="w-6 h-6 text-red-600" />
          )}
          <h2 className="text-lg font-semibold">
            {isSetujui ? "Setujui Pinjaman" : "Tolak Pinjaman"}
          </h2>
        </div>

        <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
          <p className="font-mono text-xs text-gray-500">{item.noPinjaman}</p>
          <p>
            <span className="text-gray-500">Anggota:</span>{" "}
            <span className="font-semibold">{item.noAnggota}</span>
          </p>
          <p>
            <span className="text-gray-500">Jumlah:</span>{" "}
            <span className="font-semibold">
              {formatRp(item.jumlahPinjaman)}
            </span>
          </p>
          <p>
            <span className="text-gray-500">Tenor:</span> {item.tenor} bulan @{" "}
            {item.bungaPerBulan}%/bln
          </p>
          <p>
            <span className="text-gray-500">Tujuan:</span> {item.tujuan}
          </p>
          <p>
            <span className="text-gray-500">Cicilan/bln:</span>{" "}
            <span className="font-semibold text-blue-600">
              {formatRp(item.cicilanPerBulan)}
            </span>
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Catatan Admin{" "}
            {!isSetujui && <span className="text-red-500">*</span>}
            {isSetujui && (
              <span className="text-gray-400 text-xs ml-1">(opsional)</span>
            )}
          </label>
          <textarea
            rows={3}
            placeholder={
              isSetujui
                ? "Tambahkan catatan jika perlu..."
                : "Alasan penolakan..."
            }
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>

        <div className="flex gap-3 pt-1">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onCancel}
            disabled={loading}
          >
            Batal
          </Button>
          <Button
            className={`flex-1 flex items-center justify-center gap-2 ${isSetujui ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}
            onClick={() => onConfirm(catatan)}
            disabled={loading || (!isSetujui && !catatan.trim())}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isSetujui ? (
              <BadgeCheck className="w-4 h-4" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
            {loading ? "Memproses..." : isSetujui ? "Ya, Setujui" : "Ya, Tolak"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Baris tabel pinjaman ──────────────────────────────────────────────────────
function BarisPinjaman({ item, onAksi }) {
  const [expand, setExpand] = useState(false);

  return (
    <>
      <tr className="hover:bg-gray-50 border-b">
        <td className="px-4 py-3 text-xs font-mono text-gray-500">
          {item.noPinjaman}
        </td>
        <td className="px-4 py-3 font-medium">{item.noAnggota}</td>
        <td className="px-4 py-3 font-semibold">
          {formatRp(item.jumlahPinjaman)}
        </td>
        <td className="px-4 py-3 text-sm">{item.tenor} bln</td>
        <td className="px-4 py-3 text-sm">
          {formatRp(item.cicilanPerBulan)}/bln
        </td>
        <td className="px-4 py-3">
          <StatusBadge status={item.status} />
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {/* Tombol aksi hanya muncul untuk status Menunggu */}
            {item.status === "Menunggu Persetujuan" && (
              <>
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-xs h-7 px-2"
                  onClick={() => onAksi(item, "Disetujui")}
                >
                  <BadgeCheck className="w-3 h-3 mr-1" /> Setujui
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 text-xs h-7 px-2"
                  onClick={() => onAksi(item, "Ditolak")}
                >
                  <XCircle className="w-3 h-3 mr-1" /> Tolak
                </Button>
              </>
            )}
            <button
              className="text-gray-400 hover:text-gray-600 ml-1"
              onClick={() => setExpand(!expand)}
            >
              {expand ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </td>
      </tr>

      {/* Baris detail expand */}
      {expand && (
        <tr className="bg-blue-50 border-b">
          <td colSpan={7} className="px-6 py-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div>
                <p className="text-xs text-gray-500">Tujuan</p>
                <p className="font-medium">{item.tujuan}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Tagihan</p>
                <p className="font-medium">{formatRp(item.totalPinjaman)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Bunga</p>
                <p className="font-medium text-orange-600">
                  {formatRp(item.totalBunga)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Progress Cicilan</p>
                <p className="font-medium">
                  {item.cicilanTerbayar}/{item.tenor}
                </p>
              </div>
              {item.catatanAdmin && (
                <div className="col-span-2 md:col-span-4">
                  <p className="text-xs text-gray-500">Catatan Admin</p>
                  <p className="font-medium text-yellow-700">
                    {item.catatanAdmin}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-500">Diajukan</p>
                <p className="font-medium">
                  {new Date(item.createdAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// KOMPONEN UTAMA
// ─────────────────────────────────────────────────────────────────────────────
export default function approve() {
  const { user } = useContext(UserContext);

  const {
    pinjaman,
    pagination,
    loading,
    loadingAksi,
    error,
    stats,
    fetchSemua,
    updateStatus,
  } = useApprove();

  // ── Toast ─────────────────────────────────────────────────────────────
  const [toast, setToast] = useState(null);
  const showToast = (type, message) => setToast({ type, message });

  // ── Modal state ───────────────────────────────────────────────────────
  const [modal, setModal] = useState(null); // { item, aksi }

  // ── Filter & search ───────────────────────────────────────────────────
  const [filterStatus, setFilterStatus] = useState("");
  const [searchNo, setSearchNo] = useState("");
  const [page, setPage] = useState(1);

  const handleFilter = (status, p = 1) => {
    setFilterStatus(status);
    setPage(p);
    fetchSemua({ status, page: p });
  };

  // Filter search lokal (by noAnggota atau noPinjaman)
  const pinjamanFiltered = pinjaman.filter((p) => {
    if (!searchNo) return true;
    return (
      p.noAnggota?.toLowerCase().includes(searchNo.toLowerCase()) ||
      p.noPinjaman?.toLowerCase().includes(searchNo.toLowerCase())
    );
  });

  // ── Konfirmasi aksi dari modal ────────────────────────────────────────
  const handleConfirm = async (catatan) => {
    const result = await updateStatus(modal.item._id, {
      status: modal.aksi,
      catatanAdmin: catatan,
    });
    showToast(result.success ? "success" : "error", result.message);
    setModal(null);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
      {modal && (
        <ModalAksi
          item={modal.item}
          aksi={modal.aksi}
          onConfirm={handleConfirm}
          onCancel={() => setModal(null)}
          loading={loadingAksi}
        />
      )}

      <h1 className="text-2xl font-bold mb-6">Persetujuan Pinjaman</h1>

      {/* Error global */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* ── Statistik ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          {
            label: "Menunggu",
            value: stats.menunggu,
            color: "text-yellow-600",
            bg: "bg-yellow-50 border-yellow-200",
          },
          {
            label: "Disetujui",
            value: stats.disetujui,
            color: "text-green-600",
            bg: "bg-green-50 border-green-200",
          },
          {
            label: "Ditolak",
            value: stats.ditolak,
            color: "text-red-600",
            bg: "bg-red-50 border-red-200",
          },
          {
            label: "Lunas",
            value: stats.lunas,
            color: "text-blue-600",
            bg: "bg-blue-50 border-blue-200",
          },
        ].map((s) => (
          <Card key={s.label} className={`border ${s.bg}`}>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Filter & Search ── */}
      <div className="flex flex-wrap gap-3 mb-4 items-center">
        {/* Filter tombol status */}
        <div className="flex gap-2 flex-wrap">
          {["", "Menunggu Persetujuan", "Disetujui", "Ditolak", "Lunas"].map(
            (s) => (
              <button
                key={s}
                onClick={() => handleFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors
                ${
                  filterStatus === s
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {s || "Semua"}
              </button>
            ),
          )}
        </div>

        {/* Search */}
        <div className="relative ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Cari no. anggota / no. pinjaman..."
            value={searchNo}
            onChange={(e) => setSearchNo(e.target.value)}
            className="pl-9 w-64 text-sm"
          />
        </div>
      </div>

      {/* ── Tabel ── */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b text-left">
                    <th className="px-4 py-3 font-semibold text-gray-600">
                      No. Pinjaman
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-600">
                      No. Anggota
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-600">
                      Jumlah
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-600">
                      Tenor
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-600">
                      Cicilan/Bln
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-600">
                      Status
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-600">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pinjamanFiltered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="text-center py-12 text-gray-400"
                      >
                        Tidak ada data pinjaman
                      </td>
                    </tr>
                  ) : (
                    pinjamanFiltered.map((item) => (
                      <BarisPinjaman
                        key={item._id}
                        item={item}
                        onAksi={(item, aksi) => setModal({ item, aksi })}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 p-4 border-t">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => p - 1);
                  fetchSemua({ status: filterStatus, page: page - 1 });
                }}
              >
                ← Prev
              </Button>
              <span className="text-sm text-gray-600">
                Halaman {page} / {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  setPage((p) => p + 1);
                  fetchSemua({ status: filterStatus, page: page + 1 });
                }}
              >
                Next →
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
