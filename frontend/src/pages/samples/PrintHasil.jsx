import { useState } from 'react';
import { fetchHasilByExmrn, fetchHasilByMrn } from '../../controllers/samplesController';

export default function HasilPemeriksaanPage() {
  const [searchInput, setSearchInput] = useState('');
  const [hasil, setHasil] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchInput.trim()) {
      alert('Masukkan Lab Number atau MRN');
      return;
    }

    setIsLoading(true);
    setHasil(null);

    try {
      // Coba cari dengan exmrn dulu
      try {
        const data = await fetchHasilByExmrn(searchInput);
        if (data) {
          setHasil(data);
          return;
        }
      } catch (err) {
        console.log('Gagal mencari dengan exmrn:', err.message);
      }

      // Jika tidak ketemu, coba dengan mrn
      try {
        const data = await fetchHasilByMrn(searchInput);
        if (data) {
          setHasil(data);
          return;
        }
      } catch (err) {
        console.log('Gagal mencari dengan mrn:', err.message);
      }

      // Jika kedua pencarian gagal
      alert('Data tidak ditemukan dengan Lab Number maupun MRN tersebut');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Cari Laporan Pemeriksaan</h2>
      
      <div className="mb-4">
        <input
          type="text"
          placeholder="Masukkan Lab Number atau MRN"
          className="border px-2 py-1 w-full max-w-md"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
      </div>

      <button 
        className="px-4 py-1 bg-blue-500 text-white disabled:bg-blue-300"
        onClick={handleSearch}
        disabled={isLoading}
      >
        {isLoading ? 'Mencari...' : 'Cari'}
      </button>

      {hasil && (
        <div id="hasil-pemeriksaan" className="mt-6">
          <h3 className="text-lg font-bold mb-2">Laporan Hasil</h3>
          <p><strong>Nama Pasien:</strong> {hasil.namaPasien}</p>
          <p><strong>Tanggal Sampling:</strong> {hasil.tanggalSampling}</p>
          <table className="table-auto mt-4 border">
            <thead>
              <tr>
                <th>Hasil Pemeriksaan</th>
              </tr>
            </thead>
            <tbody>
              {hasil.pemeriksaan.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.hasilPemeriksaan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}