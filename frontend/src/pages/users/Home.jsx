import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation

export default function Home() {
  const [currentTime, setCurrentTime] = useState(new Date());

  const currentHour = currentTime.getHours();
  let greeting;

  if (currentHour < 12) {
    greeting = "SELAMAT PAGI";
  } else if (currentHour < 18) {
    greeting = "SELAMAT SIANG";
  } else {
    greeting = "SELAMAT MALAM";
  }

  // Array gambar untuk slideshow
  const images = ["Slide 1.png", "Slide 2.png"];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Efek untuk mengganti slide setiap 3 detik
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000); // Ganti slide setiap 3 detik

    return () => clearInterval(interval); // Bersihkan interval saat komponen di-unmount
  }, [images.length]);

  // Efek untuk memperbarui waktu setiap detik
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime
    .toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    .replace(/\./g, ":");

 return (
  <div className="flex flex-col items-center justify-center h-screen bg-white-500 text-black p-7 relative">
    {/* Link di pojok kiri atas */}
    <Link
      to="/dashboard"
      className="absolute top-4 left-4 px-4 py-2 bg-white text-green-600 rounded-md font-medium hover:bg-gray-100 transition-colors flex items-center"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 text-gray-700 mr-2"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.25 12l8.954-8.955a1.125 1.125 0 011.591 0L21.75 12M4.5 9.75v10.125A1.125 1.125 0 005.625 21H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125a1.125 1.125 0 001.125-1.125V9.75M8.25 21h8.25" />
      </svg>
      Dashboard
    </Link>

    <h1
      className="text-6xl font-bold mb-2"
      style={{
        fontFamily: "Pacifico",
      }}
    >
      {greeting}
    </h1>
    <h2
      className="text-5xl font-bold mb-2"
      style={{
        fontFamily: "Pacifico",
      }}
    >
      SELAMAT DATANG DI PORTAL KPU KOPERASI RSCM 2025
    </h2>
    <h2 className="text-5xl font-bold mb-6">{formattedTime}</h2>

    {/* Slideshow Gambar */}
    <div className="relative w-3/4 h-96 mt-6 overflow-hidden rounded-lg shadow-lg">
      <img
        src={images[currentIndex]} // Gambar saat ini
        alt="Slide"
        className="w-full h-full object-cover transition duration-700"
      />
    </div>
  </div>
);
};
