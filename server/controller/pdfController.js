import axios from "axios";
import fs from "fs";
import FormData from "form-data";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

export const uploadPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const filePath = req.file.path;

    // Forward to Python AI service
    const formData = new FormData();
    formData.append("file", fs.createReadStream(filePath), {
      filename: req.file.originalname,
      contentType: "application/pdf",
    });

    const response = await axios.post(
      `${AI_SERVICE_URL}/process-pdf`,
      formData,
      {
        headers: formData.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 120000, // 2 minutes timeout for large PDFs
      }
    );

    // Clean up uploaded file
    fs.unlink(filePath, (err) => {
      if (err) console.error("Failed to delete temp file:", err);
    });

    res.json(response.data);
  } catch (err) {
    console.error("PDF processing error:", err.message);

    // Clean up on error too
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, () => {});
    }

    if (err.code === "ECONNREFUSED") {
      return res.status(503).json({
        error:
          "AI service is not running. Please start the Python AI service on port 8000.",
      });
    }

    res.status(500).json({
      error: err.response?.data?.error || "Failed to process PDF",
    });
  }
};
