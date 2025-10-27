import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import FormData from "../models/FormData.js";
import { generateFilledPDF } from "../utils/docxToPdf.js";

const router = express.Router();

// Path helpers for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🧾 POST: Save form data & generate PDF
router.post("/", async (req, res) => {
  try {
    const payload = req.body;

    // 1️⃣ Save form data in MongoDB
    const newForm = new FormData(payload);
    await newForm.save();
    console.log("✅ Form data saved to database");

    // 2️⃣ Generate PDF (from template or fallback)
    const pdfBuffer = await generateFilledPDF(payload);

    // 3️⃣ Send PDF as downloadable file
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="filled-form.pdf"`,
    });

    res.send(pdfBuffer);
    console.log("✅ PDF sent to client");
  } catch (err) {
    console.error("❌ Error in form route:", err.message);
    res
      .status(500)
      .json({ error: "Internal server error while generating PDF" });
  }
});

export default router;
