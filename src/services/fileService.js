// src/services/fileService.js
const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");
const { Document, Packer, Paragraph, TextRun } = require("docx");

const tempDir = path.join(__dirname, "..", "temp");
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

// Maximum characters we'll allow in generated documents (tweak as needed)
const MAX_CHARS = 20000;

// --- PDF GENERATOR ---
async function createPDF(text) {
  return new Promise((resolve, reject) => {
    try {
      const safeText = (text || "").slice(0, MAX_CHARS);
      const filePath = path.join(tempDir, `vomne_${Date.now()}.pdf`);
      const doc = new PDFDocument({ autoFirstPage: true, margin: 50 });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);
      doc.fontSize(14).text(safeText, { align: "left", paragraphGap: 6 });
      doc.end();

      stream.on("finish", () => resolve(filePath));
      stream.on("error", (err) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
}

// --- DOCX GENERATOR ---
async function createDOCX(text) {
  try {
    const safeText = (text || "").slice(0, MAX_CHARS);
    const filePath = path.join(tempDir, `vomne_${Date.now()}.docx`);

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [new Paragraph({ children: [new TextRun(safeText)] })],
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(filePath, buffer);
    return filePath;
  } catch (err) {
    throw err;
  }
}

module.exports = { createPDF, createDOCX };
