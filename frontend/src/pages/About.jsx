import React from "react";
import { Link } from "react-router-dom";

const AboutMe = () => {
  return (
    <div className="relative flex items-center justify-center h-screen bg-white-100">
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Bagian Kiri - Profil */}
        <div className="flex-1">
          <p className="text-black-700 text-lg leading-relaxed">
            <span className="text-3xl font-serif leading-tight">H</span>alo! Selamat datang di 
            SISTEM INFORMASI PENJADWALAN DAN PENGAMBILAN HASIL PEMERIKSAAN SAMPEL THYROID STIMULATING HORMONE.
            Aplikasi ini
            dirancang untuk memudahkan pengelolaan jadwal dan hasil pemeriksaan
            laboratorium, khususnya untuk pasien dan tenaga medis.
          </p>

          <div className="mt-12">
            <h2 className="text-xl text-black-600 mb-4">Tentang Proyek Ini</h2>
            <p className="text-black-600 leading-relaxed">
              Sistem ini membantu pengguna, baik dari administrasi, perawat, analis,
              konsulen, hingga pasien, untuk mengelola berbagai proses seperti
              penjadwalan, pengambilan sampel, dan pelaporan hasil pemeriksaan.
            </p>
            <p className="text-black-600 leading-relaxed mt-4">
              Tugas Proyek Skripsi ini dikembangkan menggunakan teknologi modern seperti MERN Stack (MongoDB,
              Express, React, dan Node.js), sistem ini berfokus pada efisiensi,
              akurasi, dan kemudahan penggunaan.
            </p>
          </div>
        </div>

        {/* Bagian Kanan - Foto dan Kontak */}
        <div className="md:w-48 flex-shrink-0">
          <div className="sticky top-8">
            <img
              src="./UNSADA LOGO.png"
              alt="Profile"
              className="rounded-full w-48 h-48 object-cover"
            />
            <div className="mt-4 text-center">
              <Link
                to="mailto:2021112026.muhamadfarhan@gmail.com
                "
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                2021112026.muhamadfarhan@gmail.com
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default AboutMe;
