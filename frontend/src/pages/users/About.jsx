import { QRCodeCanvas } from "qrcode.react";

export default function About() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-6">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">About This Project</h1>
      <p className="text-lg text-gray-600 max-w-xl mb-8">
        Ini adalah halaman About sederhana. Scan QR code di bawah untuk informasi lebih lanjut! 😉
      </p>

      {/* QR Code Rickroll */}
      <div className="bg-white p-4 rounded-2xl shadow-md">
        <QRCodeCanvas
          value="https://www.youtube.com/watch?v=xvFZjo5PgG0"
          size={200}
          bgColor="#ffffff"
          fgColor="#000000"
          level="H"
          includeMargin={true}
        />
      </div>

      <p className="mt-6 text-gray-500 text-sm">
        (Profil)
      </p>
    </div>
  );
}
