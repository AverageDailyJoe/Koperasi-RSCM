import Sample from "../models/SampleModel.js";

const calculateSchedule = async () => {
  const businessHours = [7, 8, 9, 10, 11, 13, 14, 15, 16];
  const maxSamplesPerHour = 125;

  const isWeekend = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  // Function to add business days (skips weekends)
  const addBusinessDays = (date, days) => {
    const result = new Date(date);
    let added = 0;
    while (added < days) {
      result.setDate(result.getDate() + 1);
      if (!isWeekend(result)) {
        added++;
      }
    }
    return result;
  };

  // Calculate next available slot
  const findNextAvailableSlot = async () => {
    const now = new Date();
    const startDate = addBusinessDays(now, 2); // mulai +2 hari kerja
    startDate.setHours(businessHours[0], 0, 0, 0);

    let date = new Date(startDate);

    while (true) {
      for (let hour of businessHours) {
        const slot = new Date(date);
        slot.setHours(hour, 0, 0, 0);

        const nextHour = new Date(slot);
        nextHour.setHours(hour + 1, 0, 0, 0);

        const sampleCount = await Sample.countDocuments({
          scheduledAt: {
            $gte: slot,
            $lt: nextHour,
          },
        });

        if (sampleCount < maxSamplesPerHour) {
          return slot;
        }
      }
       // Jika semua jam penuh, pindah ke hari kerja berikutnya
       date = addBusinessDays(date, 1);
       date.setHours(businessHours[0], 0, 0, 0);
    }
  };

  return findNextAvailableSlot();
};

export default calculateSchedule;