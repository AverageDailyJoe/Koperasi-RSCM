import Schedule from "../models/ScheduleModel.js";
import moment from "moment";

// Fungsi untuk mendapatkan tanggal kerja terdekat (+2 hari)
const getNextWorkday = (startDate, daysToAdd) => {
  let date = moment(startDate).add(daysToAdd, "days");
  while (date.isoWeekday() > 5) {
    // Jika Sabtu (6) atau Minggu (7), lompat ke Senin
    date.add(1, "days");
  }
  return date.format("YYYY-MM-DD");
};

// Fungsi untuk menjadwalkan sampel
const scheduleSample = async () => {
  let startDate = moment(); // Hari ini
  let scheduledDate = getNextWorkday(startDate, 2); // Mulai dari +2 hari

  // Jam kerja yang tersedia
  const workHours = ["07:00-08:00", "08:00-09:00", "09:00-10:00", "10:00-11:00",
                     "11:00-12:00", "13:00-14:00", "14:00-15:00", "15:00-16:00"];

  while (true) {
    for (let hour of workHours) {
      let slot = await Schedule.findOne({ tanggal: scheduledDate, jam: hour });

      if (!slot) {
        // Jika slot belum ada, buat slot baru
        slot = new Schedule({ tanggal: scheduledDate, jam: hour });
        await slot.save();
      }

      if (slot.sampel_terisi < slot.kapasitas) {
        // Tambahkan sampel ke slot ini
        slot.sampel_terisi += 1;
        await slot.save();
        return { tanggal: slot.tanggal, jam: slot.jam }; // Kembalikan jadwal yang dipilih
      }
    }

    // Jika semua slot penuh, cek hari kerja berikutnya
    scheduledDate = getNextWorkday(scheduledDate, 1);
  }
};
