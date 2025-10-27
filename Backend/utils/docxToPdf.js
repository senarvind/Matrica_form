import fs from "fs";
import path from "path";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import mammoth from "mammoth";
import puppeteer from "puppeteer";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const generateFilledPDF = async (data) => {
  const templatePath = path.join(process.cwd(), "templates", "template.docx");

  try {
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found at: ${templatePath}`);
    }

    const stats = fs.statSync(templatePath);
    if (stats.size === 0) {
      throw new Error(`Template file is empty`);
    }

    
    const content = fs.readFileSync(templatePath, "binary");
    console.log(content)
    let zip;
    try {
      zip = new PizZip(content);
    } catch (zipErr) {
      throw new Error("Invalid DOCX: ensure template is a valid .docx file");
    }

    // 3️⃣ Fill placeholders
    const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
    doc.setData(data);
    doc.render();

    // 4️⃣ Convert filled docx → HTML
    const filledBuffer = doc.getZip().generate({ type: "nodebuffer" });
    const { value: html } = await mammoth.convertToHtml({ buffer: filledBuffer });

    // 5️⃣ Render HTML → PDF
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
    await browser.close();

    console.log("✅ PDF generated successfully from template");
    return pdfBuffer;
  } catch (err) {
    console.error("⚠️ Template error:", err.message);

    // 🔁 Fallback — Create simple PDF using pdf-lib
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const text = `Template Error: ${err.message}\n\nGenerated basic PDF with form data:\n\n${JSON.stringify(
      data,
      null,
      2
    )}`;

    page.drawText(text, {
      x: 50,
      y: 750,
      size: 12,
      font,
      color: rgb(0, 0, 0),
      lineHeight: 16,
    });

    const fallbackBuffer = await pdfDoc.save();
    console.log("✅ Fallback PDF generated successfully");
    return fallbackBuffer;
  }
};
