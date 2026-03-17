/**************************** Generate Report ****************************/
const generateReport = async () => {
  const res = await fetch("/api/perawat-reports", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error);
  }

  return data;
};


/**************************** Get Report Data ****************************/
const getReportData = async () => {
  try {
    // Request to backend API
    const response = await fetch ("/api/perawat-reports");

    // Parse response as JSON
    const data = await response.json();

    // Check for errors
    if (!response.ok) {
      throw new Error(data.error || "Failed to fetch report data");
    }

    // Return the report data
    return data;
  } catch (error) {
    console.error("Error fetching report data:", error.message);
    throw error;
  }
};


export { generateReport, getReportData };
