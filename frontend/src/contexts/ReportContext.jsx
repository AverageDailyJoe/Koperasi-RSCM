import { createContext, useState } from "react";

// Create context
export const ReportContext = createContext();

// Context provider
export const ReportProvider = ({ children }) => {
  const [reports, setReports] = useState([]); // State untuk laporan

  return (
    <ReportContext.Provider value={{ reports, setReports }}>
      {children}
    </ReportContext.Provider>
  );
};
