// DI LUAR ListSamFask.jsx
import React from "react";

export const PrintPreview = React.forwardRef(({ sample }, ref) => {
  if (!sample) return null;

  return (
    <div ref={ref} className="p-6 w-[21cm] min-h-[29.7cm] bg-white text-black">
      <h2 className="text-center text-xl font-bold mb-4">Hasil Pemeriksaan</h2>
      <div className="mb-4">
        <p><strong>Nama Bayi:</strong> {sample.namaBayi}</p>
        <p><strong>Tanggal Lahir:</strong> {new Date(sample.tanggalLahir).toLocaleDateString()}</p>
        <p><strong>MRN:</strong> {sample.mrn}</p>
        <p><strong>Asal Faskes:</strong> {sample.sentBy || sample.faskes}</p>
        <p><strong>Tanggal Pemeriksaan:</strong> {new Date(sample.tanggalPemeriksaan).toLocaleDateString()}</p>
      </div>
      <hr className="my-4 border border-gray-400" />
      <table className="w-full table-fixed border-collapse border border-gray-300 mb-4 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-2 py-1">Pemeriksaan</th>
            <th className="border px-2 py-1">Hasil</th>
            <th className="border px-2 py-1">Satuan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border px-2 py-1">TSH</td>
            <td className="border px-2 py-1">{sample.hasilPemeriksaan}</td>
            <td className="border px-2 py-1">mIU/L</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-6 text-sm">
        <p><strong>Tanggal Otorisasi:</strong> {sample.authorizedAt ? new Date(sample.authorizedAt).toLocaleDateString() : "-"}</p>
        <p><strong>Dokter Pengesah:</strong> {sample.authorizedBy || "-"}</p>
      </div>
    </div>
  );
});
