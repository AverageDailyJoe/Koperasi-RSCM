import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';

const usePrintHandler = () => {
  const componentRef = useRef();
  const [printData, setPrintData] = useState(null);
  
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Hasil_Pemeriksaan_${printData?.mrn || ''}`,
    onAfterPrint: () => setPrintData(null),
  });

  const triggerPrint = (data) => {
    setPrintData(data);
    setTimeout(handlePrint, 100); // Beri waktu untuk render komponen
  };

  return {
    printRef: componentRef,
    print: triggerPrint,
    printData,
    PrintComponent: ({ children }) => (
      <div style={{ display: "none" }}>
        {printData && children}
      </div>
    )
  };
};

export default usePrintHandler;