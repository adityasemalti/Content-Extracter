import axios from "axios";
import fs from "fs";
import FormData from "form-data";

export const uploadPDF = async (req, res) => {
  try {
    const filePath = req.file.path;

    const formData = new FormData();
    formData.append("file", fs.createReadStream(filePath));

    const response = await axios.post(
      "http://localhost:8000/process-pdf",
      formData,
      { headers: formData.getHeaders() }
    );

    res.json(response.data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error processing PDF" });
  }
};