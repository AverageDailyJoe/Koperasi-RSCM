// src/components/TodaysSamplesList.jsx
import { useState, useEffect } from "react";
import moment from "moment";
import "moment/locale/id";

// Accept 'samples' as a prop
const TodaysSamplesList = ({ samples }) => {
  const [todaySamples, setTodaySamples] = useState([]);

  // No longer need internal loading/error state if samples are passed from parent
  useEffect(() => {
    moment.locale("id");
    // Filter for samples created today when samples prop changes
    const filtered = samples.filter(
      (sample) =>
        sample.scheduledAt &&
        moment(sample.scheduledAt).isValid() &&
        moment(sample.scheduledAt).isSame(moment(), "day")
    );
    setTodaySamples(filtered);
  }, [samples]); // Depend on samples prop

  // Removed internal loading/error checks; handled by parent
  return (
    <div className="w-full p-4 mx-auto bg-white rounded-lg shadow-md">
      <h2 className="mb-4 text-2xl  font-bold text-gray-800">
        Jadwal Sample Hari Ini ({moment().format("D MMMM, YYYY")})
      </h2>

      {todaySamples.length === 0 ? (
        <div className="p-6 text-center text-gray-500 bg-gray-50 rounded-md">
          Tidak ada sample yang dijadwalkan hari ini.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full leading-normal bg-white border border-gray-200 divide-y divide-gray-200 rounded-lg">
            <thead>
              <tr>
              <th className="px-5 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase bg-gray-100">
                  No.
                </th>
                <th className="px-5 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase bg-gray-100">
                  EXMRN
                </th>
                <th className="px-5 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase bg-gray-100">
                  Nama Bayi
                </th>
                <th className="px-5 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase bg-gray-100">
                  Jadwal Pemeriksaan
                </th>
                <th className="px-5 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase bg-gray-100">
                  Status
                </th>
               </tr>
            </thead>
            <tbody>
            {todaySamples.map((sample, index) => (
                <tr key={sample._id || index} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm text-gray-800 whitespace-no-wrap border-b border-gray-200">
                    {index + 1}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-800 whitespace-no-wrap border-b border-gray-200">
                    {sample.exmrn || "N/A"}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-800 whitespace-no-wrap border-b border-gray-200">
                    {sample.namaBayi || "N/A"}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-800 whitespace-no-wrap border-b border-gray-200">
                    {sample.tanggalPemeriksaan
                      ? moment(sample.scheduledAt).format("DD-MM-YYYY HH:mm")
                      : "N/A"}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-800 whitespace-no-wrap border-b border-gray-200">
                    <span
                      className={`relative inline-block px-3 py-1 font-semibold leading-tight
                      ${
                        sample.status === "Approved"
                          ? "text-green-900"
                          : sample.status === "Rejected"
                          ? "text-red-900"
                          : sample.status === "Pending Approval"
                          ? "text-yellow-900"
                          : "text-gray-900"
                      }
                    `}
                    >
                      <span
                        aria-hidden
                        className={`absolute inset-0 opacity-50 rounded-full
                        ${
                          sample.status === "Sudah di approve, sedang dikerjakan."
                            ? "bg-green-200"
                            : sample.status === "Rejected"
                            ? "bg-red-200"
                            : sample.status === "Pending Approval"
                            ? "bg-yellow-200"
                            : "bg-gray-200"
                        }
                      `}
                      ></span>
                      <span className="relative">{sample.status || "N/A"}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TodaysSamplesList;
