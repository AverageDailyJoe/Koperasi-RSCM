import Sample from "../models/SampleModel.js"; 

const isWeekday = (date) => {
    const day = date.getDay();
    return day !== 0 && day !== 6; // 0 = Minggu, 6 = Sabtu
  };
  
  // Fungsi cari tanggal kerja berikutnya
  const getNextWorkday = (date) => {
    let nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
  
    while (!isWeekday(nextDate)) {
      nextDate.setDate(nextDate.getDate() + 1);
    }
  
    return nextDate;
  };
  
  const timeSlots = [
    "07:00",
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "13:00",
    "14:00",
    "15:00",
  ];
  
  // Fungsi utama generate jadwal
  export const newScheduleSamples = async (req, res) => {
    try {
      const { sampleIds } = req.body; // sampleIds dari frontend
  
      const samples = await Sample.find({ _id: { $in: sampleIds } });
  
      if (!samples.length) {
        return res.status(404).json({ message: "No samples found." });
      }
  
      let currentDate = new Date(); // Mulai dari hari ini
      currentDate = getNextWorkday(currentDate); // pastikan mulai dari hari kerja
      let currentSlotIndex = 0;
      let slotCapacity = 0;
  
      for (const sample of samples) {
        if (slotCapacity >= 125) {
          // Pindah slot
          currentSlotIndex += 1;
          slotCapacity = 0;
        }
  
        if (currentSlotIndex >= timeSlots.length) {
          // Pindah hari
          currentDate = getNextWorkday(currentDate);
          currentSlotIndex = 0;
          slotCapacity = 0;
        }
  
        const [hours, minutes] = timeSlots[currentSlotIndex].split(":");
        const tanggalPemeriksaan = new Date(currentDate);
        tanggalPemeriksaan.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
        sample.tanggalPemeriksaan = tanggalPemeriksaan;
        slotCapacity++;
  
        await sample.save();
      }
  
      res.status(200).json({ message: "Samples scheduled successfully!" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error scheduling samples." });
    }
  };