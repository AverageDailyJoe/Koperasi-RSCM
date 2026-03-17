const approveSamples = async (req, res) => {
    try {
      const { startDate, endDate, approvedBy } = req.body;
  
      // Validate inputs
      if (!startDate || !endDate || !approvedBy) {
        return res.status(400).json({
          success: false,
          message: "Start date, end date, and approver name are required.",
        });
      }
  
      // Query to find samples in the given range
      const query = {
        tanggalPemeriksaan: {
          $gte: new Date(startDate + "T00:00:00.000Z"),
          $lte: new Date(endDate + "T23:59:59.999Z"),
        },
        approvedBy: { $exists: false }, // Ensure only unapproved samples are processed
      };
  
      // Update matching samples
      const result = await Sample.updateMany(query, { $set: { approvedBy } });
  
      res.status(200).json({
        success: true,
        message: `${result.modifiedCount} samples approved.`,
      });
    } catch (error) {
      console.error("Error in approveSamples:", error);
      res.status(500).json({
        success: false,
        message: "Error approving samples",
        error: error.message,
      });
    }
  };
  
  export default approveSamples;
  