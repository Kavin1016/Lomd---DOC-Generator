// src/routes/generate.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const { createPDF, createDOCX } = require("../services/fileService"); // ✅ Correct import

const router = express.Router();
const tempDir = path.join(__dirname, "../temp");

// Ensure temp directory exists
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

// -------- PDF Route ----------
router.post("/pdf", async (req, res) => {
  try {
    const { text } = req.body;
    console.log("📩 Received PDF request:", text);

    const filePath = await createPDF(text);
    console.log("📄 Generated PDF:", filePath);

    // ✅ Send and cleanup
    res.download(filePath, "vomne.pdf", (err) => {
      if (err) {
        console.error("❌ Error sending PDF:", err);
        res.status(500).json({ error: "Failed to send PDF" });
      }
      fs.unlink(filePath, (deleteErr) => {
        if (deleteErr) console.error("🧹 Cleanup failed:", deleteErr);
        else console.log("🧹 Temp PDF deleted:", filePath);
      });
    });
  } catch (err) {
    console.error("❌ Error in /pdf route:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

// -------- DOCX Route ----------
router.post("/docx", async (req, res) => {
  try {
    const { text } = req.body;
    console.log("📩 Received DOCX request:", text);

    const filePath = await createDOCX(text);
    console.log("📄 Generated DOCX:", filePath);

    // ✅ Send and cleanup
    res.download(filePath, "vomne.docx", (err) => {
      if (err) {
        console.error("❌ Error sending DOCX:", err);
        res.status(500).json({ error: "Failed to send DOCX" });
      }
      fs.unlink(filePath, (deleteErr) => {
        if (deleteErr) console.error("🧹 Cleanup failed:", deleteErr);
        else console.log("🧹 Temp DOCX deleted:", filePath);
      });
    });
  } catch (err) {
    console.error("❌ Error in /docx route:", err);
    res.status(500).json({ error: "Failed to generate DOCX" });
  }
});

module.exports = router;
