import Sample from "../models/SampleModel.js";

export const getHasilByExmrn = async (req, res) => {
    try {
      const sample = await Sample.findOne({ exmrn: req.params.exmrn });
      if (!sample) return res.status(404).json({ message: 'Data tidak ditemukan' });
      res.status(200).json(sample);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

export const getHasilByMrn = async (req, res) => {
    try {
      const sample = await Sample.findOne({ mrn: req.params.mrn });
      if (!sample) return res.status(404).json({ message: 'Data tidak ditemukan' });
      res.status(200).json(sample);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };