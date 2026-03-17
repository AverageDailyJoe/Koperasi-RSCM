import Pinjaman from "../models/pinjamanModel.js";
import Cicilan from "../models/CicilanModel.js";

// Helper hitung cicilan flat
const hitungCicilan = (jumlah, tenor, bungaPerBulan) => {
  const bungaBulanan = Math.ceil((jumlah * bungaPerBulan) / 100);
  const totalBunga = bungaBulanan * tenor;
  const totalTagihan = jumlah + totalBunga;
  const cicilanPerBulan = Math.ceil(totalTagihan / tenor);
  return { bungaBulanan, totalBunga, totalTagihan, cicilanPerBulan };
};

// GET /api/pinjaman/:noAnggota
export const getPinjamanAnggota = async (req, res) => {
  try {
    const { noAnggota } = req.params;
    if (!noAnggota)
      return res.status(400).json({ message: "noAnggota wajib diisi" });
    const data = await Pinjaman.find({ noAnggota }).sort({ createdAt: -1 });
    res.json({ success: true, data });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Gagal mengambil data pinjaman", error: error.message });
  }
};

// GET /api/pinjaman/detail/:pinjamanId
export const getDetailPinjaman = async (req, res) => {
  try {
    const { pinjamanId } = req.params;
    const pinjaman = await Pinjaman.findById(pinjamanId);
    if (!pinjaman)
      return res.status(404).json({ message: "Pinjaman tidak ditemukan" });
    const cicilan = await Cicilan.find({ pinjamanId }).sort({ ke: 1 });
    res.json({ success: true, data: { pinjaman, cicilan } });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Gagal mengambil detail pinjaman",
        error: error.message,
      });
  }
};

// POST /api/pinjaman/:noAnggota/ajukan
export const ajukanPinjaman = async (req, res) => {
  try {
    const { noAnggota } = req.params;
    const { jumlah, tenor, tujuan, bungaPerBulan = 1 } = req.body;

    if (!noAnggota)
      return res.status(400).json({ message: "noAnggota wajib diisi" });

    const jumlahNum = Number(jumlah);
    if (!jumlahNum || jumlahNum < 100000)
      return res
        .status(400)
        .json({ message: "Jumlah pinjaman minimal Rp 100.000" });

    if (![6, 10, 12, 24].includes(Number(tenor)))
      return res
        .status(400)
        .json({ message: "Tenor harus 6, 10, 12, atau 24 bulan" });

    const pinjamanAktif = await Pinjaman.findOne({
      noAnggota,
      status: { $in: ["Menunggu Persetujuan", "Disetujui"] },
    });
    if (pinjamanAktif)
      return res.status(400).json({
        message: `Masih ada pinjaman aktif (${pinjamanAktif.noPinjaman}). Selesaikan dulu sebelum mengajukan baru.`,
      });

    const pinjaman = new Pinjaman({
      noAnggota,
      jumlah: jumlahNum,
      tenor: Number(tenor),
      bungaPerBulan: Number(bungaPerBulan),
      tujuan: tujuan || "",
    });
    await pinjaman.save();

    res
      .status(201)
      .json({
        success: true,
        message: "Pengajuan pinjaman berhasil dikirim",
        data: pinjaman,
      });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Gagal mengajukan pinjaman", error: error.message });
  }
};

// PATCH /api/pinjaman/:pinjamanId/status
export const updateStatusPinjaman = async (req, res) => {
  try {
    const { pinjamanId } = req.params;
    const { status, catatanAdmin, disetujuiOleh } = req.body;

    const statusValid = [
      "Menunggu Persetujuan",
      "Disetujui",
      "Ditolak",
      "Lunas",
    ];
    if (!statusValid.includes(status))
      return res.status(400).json({ message: "Status tidak valid" });

    const pinjaman = await Pinjaman.findById(pinjamanId);
    if (!pinjaman)
      return res.status(404).json({ message: "Pinjaman tidak ditemukan" });

    pinjaman.status = status;
    if (catatanAdmin) pinjaman.catatanAdmin = catatanAdmin;

    if (status === "Disetujui") {
      const { totalBunga, totalTagihan, cicilanPerBulan } = hitungCicilan(
        pinjaman.jumlah,
        pinjaman.tenor,
        pinjaman.bungaPerBulan,
      );
      pinjaman.totalBunga = totalBunga;
      pinjaman.totalTagihan = totalTagihan;
      pinjaman.cicilanPerBulan = cicilanPerBulan;
      pinjaman.sisaPokok = pinjaman.jumlah;
      pinjaman.tanggalDisetujui = new Date();
      pinjaman.disetujuiOleh = disetujuiOleh || "";
    }
    await pinjaman.save();

    res.json({
      success: true,
      message: `Status diubah ke "${status}"`,
      data: pinjaman,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Gagal mengubah status pinjaman",
        error: error.message,
      });
  }
};

// POST /api/pinjaman/:pinjamanId/bayar
export const bayarCicilan = async (req, res) => {
  try {
    const { pinjamanId } = req.params;
    const { keterangan, dicatatOleh } = req.body;

    const pinjaman = await Pinjaman.findById(pinjamanId);
    if (!pinjaman)
      return res.status(404).json({ message: "Pinjaman tidak ditemukan" });
    if (pinjaman.status !== "Disetujui")
      return res
        .status(400)
        .json({ message: "Pinjaman belum disetujui atau sudah lunas" });
    if (pinjaman.jumlahCicilanLunas >= pinjaman.tenor)
      return res.status(400).json({ message: "Semua cicilan sudah lunas" });

    const ke = pinjaman.jumlahCicilanLunas + 1;
    const jumlahBunga = Math.ceil(
      (pinjaman.jumlah * pinjaman.bungaPerBulan) / 100,
    );
    const isLast = ke === pinjaman.tenor;
    const jumlahPokok = isLast
      ? pinjaman.sisaPokok
      : Math.ceil(pinjaman.jumlah / pinjaman.tenor);
    const jumlahTotal = jumlahPokok + jumlahBunga;

    const cicilan = new Cicilan({
      pinjamanId,
      noAnggota: pinjaman.noAnggota,
      ke,
      jumlahPokok,
      jumlahBunga,
      jumlahTotal,
      keterangan: keterangan || `Pembayaran cicilan ke-${ke}`,
      dicatatOleh: dicatatOleh || "",
    });
    await cicilan.save();

    pinjaman.jumlahCicilanLunas += 1;
    pinjaman.sisaPokok -= jumlahPokok;
    if (pinjaman.jumlahCicilanLunas >= pinjaman.tenor) {
      pinjaman.status = "Lunas";
      pinjaman.sisaPokok = 0;
    }
    await pinjaman.save();

    res.json({
      success: true,
      message: `Cicilan ke-${ke} berhasil dicatat`,
      data: { cicilan, pinjaman },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Gagal mencatat cicilan", error: error.message });
  }
};

// GET /api/pinjaman/admin/semua
export const getAllPinjaman = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const total = await Pinjaman.countDocuments(filter);
    const data = await Pinjaman.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    res.json({
      success: true,
      data,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Gagal mengambil data pinjaman", error: error.message });
  }
};
