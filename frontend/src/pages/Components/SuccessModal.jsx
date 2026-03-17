import React from "react";
import { CheckCircle, CheckCircle2 } from "lucide-react";

const SuccessModal = ({ show, onClose, message }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white rounded-2xl shadow-lg max-w-sm w-full p-6 text-center">
        <CheckCircle2 className="mx-auto text-green-500 w-12 h-12 mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Sukses!</h2>
        <p className="text-gray-600 mb-6">{message}</p>
        <button
          onClick={onClose}
          className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition"
        >
          Tutup
        </button>
      </div>
    </div>
  );
};

export default SuccessModal;
