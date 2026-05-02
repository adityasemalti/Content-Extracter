import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import { uploadPDF } from "../controller/pdfController.js";

const router = express.Router();

router.post("/upload", upload.single("pdf"), uploadPDF);

export default router;
