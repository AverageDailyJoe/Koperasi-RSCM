import React, { forwardRef } from "react";

const PrintResultCard = forwardRef(({ sample }, ref) => {
  if (!sample) return null;

  const getResultStatus = () => {
    const value = parseFloat(sample.hasilPemeriksaan);
    
    if (value === 0) {
      return "Harap kirim ulang sample";
    } else if (value > 20) {
      return "Hasil Tinggi, kirim ulang sample untuk konfirmasi";
    } else if (value > 0 && value <= 20) {
      return "Normal";
    } else {
      return "Perlu Tindakan Lanjut"; // Untuk nilai negatif atau invalid
    }
  };

  // Inline styles untuk print
  const printStyles = `
    @media print {
      body {
        font-family: "Arial", sans-serif !important;
        font-size: 12pt !important;
        line-height: 1.5;
        color: #000 !important;
        margin: 0;
        padding: 0;
        background: white !important;
      }
      
      .print-container {
        width: 210mm;
        display: flex;
        flex-direction: column;
        min-height: 297mm;
        margin: 0 auto;
        padding: 15mm;
        box-sizing: border-box;
        position: relative;
      }
      
      .print-header {
        text-align: center;
        margin-bottom: 18px;
        border-bottom: 2px solid #000;
        padding-bottom: 10px;
      }
      
      .print-title {
        font-size: 16pt;
        font-weight: bold;
        text-transform: uppercase;
        margin: 0;
      }
      
      p {
        font-size: 12pt !important;
      }

      .print-subtitle {
        font-size: 3pt;
        margin-top: 5px;
      }
      
      .patient-info {
        margin: 20px 0;
        padding: 10px;
        background: #f8f8f8 !important;
        border: 1px solid #ddd;
        border-radius: 4px;
      }
      
      .info-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
      }
      
      .info-item {
        display: flex;
        margin-bottom: 8px;
      }
      
      .info-label {
        font-weight: bold;
        min-width: 150px;
      }
      
      .result-box {
        border: 2px solid #000;
        padding: 15px;
        margin: 20px 0;
        text-align: center;
        background: #fff !important;
      }
      
      .result-value {
        font-size: 24pt;
        font-weight: bold;
        color: #d00 !important;
        margin: 10px 0;
      }
      
      .result-unit {
        font-size: 14pt;
      }
      
      .signature-area {
        margin-top: 50px;
        display: flex;
        justify-content: space-between;
      }
      
      .signature-box {
        text-align: center;
        width: 45%;
      }
      
      .signature-line {
        border-top: 1px solid #000;
        margin-top: 60px;
        padding-top: 5px;
      }
      
      .footer-note {
        margin-top: auto;
        font-size: 10pt;
        text-align: center;
        color: #666;
      }
      
      .watermark1 {
        position: absolute;
        opacity: 0.1;
        font-size: 80pt;
       transform: rotate(-45deg);
        top: 30%;
        left: 10%;
        z-index: -1;
      }
      
      .watermark {
        position: absolute;
        opacity: 0.1;
        font-size: 80pt;
        top: 30%;
        left: 10%;
        z-index: -1;
      }

      .info-table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      
      .info-table th, 
      .info-table td {
        border: 1px solid #000 !important;
        padding: 8px 12px;
        text-align: left;
      }
      
      .info-table th {
        background-color: #f0f0f0 !important;
        font-weight: bold;
      }
      
      /* Hide non-print elements */
      .no-print {
        display: none !important;
      }
    }
  `;

  return (
    <>
      <style>{printStyles}</style>
      <div ref={ref} className="print-container">
        <div className="print-header">
          <h1 className="print-title">
          <img src="/rscm.png" />
          </h1>
          {/* <h2 className="print-subtitle">Instalasi Pelayanan Lab Terpadu</h2> */}
          <p className="print-subtitle">
            Jl. Pangeran Diponegoro No. 71, Kenari, Kec. Senen, Kota Jakarta Pusat,
            DKI Jakarta, Indonesia 10430
          </p>
        </div>

        {/* <hr style={{ border: "1px solid #000", margin: "20px 0" }} /> */}

        <div className="patient-info">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">MRN</span>
              <span>{sample.mrn}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Jenis Kelamin</span>
              <span>{sample.jenisKelamin}</span>
            </div>
            <div className="info-item">
              <span className="info-label">EXMRN</span>
              <span>{sample.exmrn}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Tanggal Lahir</span>
              <span>
                {new Date(sample.tanggalLahir).toLocaleDateString("id-ID", {
                  day: "numeric", // 6
                  month: "short", // Feb
                  year: "numeric", // 2025
                })}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Nama</span>
              <span>{sample.namaBayi}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Faskes Asal</span>
              <span>{sample.sentBy || "Faskes Utama"}</span>
            </div>
          </div>
        </div>

        {/*<div className="result-box">
          <h2>Hasil TSH Neonatal Screening</h2>
          <div className="result-value">
            {sample.hasilPemeriksaan} <span className="result-unit">mIU/L</span>
          </div>
          <p>Status: <strong>{getResultStatus()}</strong></p>
  </div>*/}

        <table className="info-table">
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Nilai</th>
              <th>Status</th>
              <th>Nilai Rujukan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>TSH Neonatus</td>
              <td>{sample.hasilPemeriksaan} mIU/L</td>
              <td>{getResultStatus()}</td>
              <td>&lt; 20 mIU/L (Normal)</td>
            </tr>
          </tbody>
        </table>

        <div className="footer-note">
          <div className="signature-area">
            <div className="signature-box">
              <p>Petugas Laboratorium</p>
              <p>{sample.approvedBy || "[Nama Petugas Laboratorium]"}</p>
            </div>
            <div className="signature-box">
              <p>Dokter Penanggung Jawab</p>
              <p>{sample.authorizedBy || "[Nama Dokter]"}</p>
            </div>
          </div>
          <p style={{ marginTop: "20px" }}>
            Dokumen ini dicetak secara elektronik pada:{" "}
            {new Date().toLocaleString("id-ID")}
          </p>
          <p style={{ fontWeight: "bold", marginTop: "10px" }}>
            THIS IS COMPUTER GENERATED. NO SIGNATURE NEEDED.
          </p>
        </div>

        <div className="watermark">
          <img src="/logo-kemenkes.png" alt="Watermark" />
        </div>
      </div>
    </>
  );
});

export default PrintResultCard;
