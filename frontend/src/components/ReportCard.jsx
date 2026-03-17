const ReportCard = ({ report }) => {
    return (
      <div className="border p-4 rounded-lg mb-4 bg-white shadow-sm">
        <h2 className="font-bold text-lg mb-2">{report.NamaBayi}</h2>
        <p>
          <strong>Tanggal Lahir:</strong>{" "}
          {new Date(report.TanggalLahir).toLocaleDateString()}
        </p>
        <p>
          <strong>Nama Orang Tua:</strong> {report.NamaOrtu}
        </p>
        <p>
          <strong>Faskes:</strong> {report.AsalFaskes}
        </p>
        <p>
          <strong>Hasil Pemeriksaan:</strong> {report.HasilPemeriksaan}
        </p>
        {report.approvedBy && (
          <p>
            <strong>Diapprove Oleh:</strong> {report.approvedBy.nama}
          </p>
        )}
      </div>
    );
  };
  
  export default ReportCard;
  