import Simpanan from "../models/SimpananModel.js";
import Transaksi from "../models/TransaksiModel.js";

const getSimpanan = async (req, res) => {
  try {
    const { noAnggota } = req.params;
    if (!noAnggota) return res.status(400).json({ message: "ID anggota tidak boleh kosong" });

    let simpanan = await Simpanan.findOne({ noAnggota });
    if (!simpanan) simpanan = await Simpanan.create({ noAnggota });

    res.json({ success: true, data: simpanan });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data simpanan", error: error.message });
  }
};

const getRiwayat = async (req, res) => {
  try {
    const { noAnggota } = req.params;
    const { page = 1, limit = 20, tipe, jenis } = req.query;
    if (!noAnggota) return res.status(400).json({ message: "ID anggota tidak boleh kosong" });

    const filter = { noAnggota };
    if (tipe) filter.tipe = tipe;
    if (jenis) filter.jenis = jenis;

    const total = await Transaksi.countDocuments(filter);
    const transaksi = await Transaksi.find(filter)
      .sort({ tanggal: -1, createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      success: true,
      data: transaksi,
      pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil riwayat transaksi", error: error.message });
  }
};

const setorSimpanan = async (req, res) => {
  try {
    const { noAnggota } = req.params;
    const { jenis, jumlah, keterangan } = req.body;

    if (!noAnggota) return res.status(400).json({ message: "ID anggota tidak boleh kosong" });

    const jenisValid = ["Pokok", "Wajib", "Sukarela"];
    if (!jenis || !jenisValid.includes(jenis)) {
      return res.status(400).json({ message: `Jenis harus salah satu dari: ${jenisValid.join(", ")}` });
    }

    const nominalNum = Number(jumlah);
    if (!nominalNum || nominalNum < 10000) {
      return res.status(400).json({ message: "Nominal minimal Rp 10.000" });
    }

    let simpanan = await Simpanan.findOne({ noAnggota });
    if (!simpanan) simpanan = new Simpanan({ noAnggota });

    const fieldMap = { Pokok: "saldoPokok", Wajib: "saldoWajib", Sukarela: "saldoSukarela" };
    simpanan[fieldMap[jenis]] += nominalNum;
    await simpanan.save();

    const saldoBaru = simpanan.saldoPokok + simpanan.saldoWajib + simpanan.saldoSukarela;

    const transaksi = new Transaksi({
      noAnggota, tipe: "setor", jenis, jumlah: nominalNum, saldo: saldoBaru,
      keterangan: keterangan || `Setoran simpanan ${jenis.toLowerCase()}`,
    });
    await transaksi.save();

    res.status(201).json({
      success: true,
      message: `Berhasil menyetor Rp ${nominalNum.toLocaleString("id-ID")}`,
      data: { transaksi, simpanan },
    });
  } catch (error) {
    console.error("setorSimpanan error:", error);
    res.status(500).json({ message: "Gagal menyetor simpanan", error: error.message });
  }
};

const tarikSimpanan = async (req, res) => {
  try {
    const { noAnggota } = req.params;
    const { jumlah, keterangan } = req.body;

    if (!noAnggota) return res.status(400).json({ message: "ID anggota tidak boleh kosong" });

    const nominalNum = Number(jumlah);
    if (!nominalNum || nominalNum < 50000) {
      return res.status(400).json({ message: "Nominal penarikan minimal Rp 50.000" });
    }

    const simpanan = await Simpanan.findOne({ noAnggota });
    if (!simpanan) return res.status(404).json({ message: "Data simpanan tidak ditemukan" });

    if (nominalNum > simpanan.saldoSukarela) {
      return res.status(400).json({
        message: `Saldo simpanan sukarela tidak mencukupi. Tersedia: Rp ${simpanan.saldoSukarela.toLocaleString("id-ID")}`,
      });
    }

    simpanan.saldoSukarela -= nominalNum;
    await simpanan.save();

    const saldoBaru = simpanan.saldoPokok + simpanan.saldoWajib + simpanan.saldoSukarela;

    const transaksi = new Transaksi({
      noAnggota, tipe: "tarik", jenis: "Sukarela", jumlah: nominalNum, saldo: saldoBaru,
      keterangan: keterangan || "Penarikan simpanan sukarela",
    });
    await transaksi.save();

    res.json({
      success: true,
      message: `Berhasil menarik Rp ${nominalNum.toLocaleString("id-ID")}`,
      data: { transaksi, simpanan },
    });
  } catch (error) {
    console.error("tarikSimpanan error:", error);
    res.status(500).json({ message: "Gagal menarik simpanan", error: error.message });
  }
};

export { getSimpanan, getRiwayat, setorSimpanan, tarikSimpanan };