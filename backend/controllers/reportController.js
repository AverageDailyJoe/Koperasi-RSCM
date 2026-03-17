import express from 'express';
import Sample from '../models/SampleModel.js';
import xlsx from 'xlsx';

// Fungsi untuk mengambil data laporan
const getReportData = async () => {
  return await Sample.find({}, { 
    NamaBayi: 1, 
    TanggalLahir: 1, 
    NamaOrtu: 1, 
    Faskes: 1, 
    HasilPemeriksaan: 1 
  }).lean();
};

// Generate spreadsheet report
const generateReport = async (req, res) => {
  try {
    // Ambil data laporan
    const reportData = await getReportData();

    // Buat workbook dan worksheet dari data laporan
    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(reportData);
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Report');

    // Konversi workbook ke buffer
    const excelBuffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // Kirim file sebagai respons
    const filename = 'report.xlsx';
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.status(200).send(excelBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export { generateReport, getReportData };
