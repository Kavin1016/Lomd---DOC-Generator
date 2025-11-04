/// src/server.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const generateRouter = require("./routes/generate");

const app = express();

// Simple home route to confirm server is alive
app.get("/", (req, res) => {
  res.send("✅ Vomne PDF & DOCX Generator Server is running!");
});

// Limit JSON body size to avoid huge uploads (tweak as needed)
app.use(express.json({ limit: "1mb" }));

// Optional: serve frontend from /frontend if you add it later
// app.use(express.static(path.join(__dirname, "..", "frontend")));

// Serve generated files temporarily (optional)
app.use("/temp", express.static(path.join(__dirname, "temp")));

// Mount API routes under /api
app.use("/api", generateRouter);

// Ensure temp folder exists
const tempDir = path.join(__dirname, "temp");
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

// Graceful cleanup on exit: remove any leftover files in temp (optional)
function clearTempFolder() {
  try {
    const files = fs.readdirSync(tempDir);
    for (const f of files) {
      const full = path.join(tempDir, f);
      fs.unlinkSync(full);
    }
    console.log("🧹 Cleared temp folder on exit.");
  } catch (err) {
    // ignore
  }
}

process.on("SIGINT", () => {
  console.log("🔌 Shutting down server (SIGINT)...");
  clearTempFolder();
  process.exit(0);
});
process.on("SIGTERM", () => {
  console.log("🔌 Shutting down server (SIGTERM)...");
  clearTempFolder();
  process.exit(0);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Vomne backend running at http://localhost:${PORT}`);
});

module.exports = app;
