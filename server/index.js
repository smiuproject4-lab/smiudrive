const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const path = require("path");
const { connectDB } = require("./config/db");

dotenv.config();

const app = express();

/* -------------------- Middlewares -------------------- */
app.use(cors({ origin: "*", credentials: false }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

/* -------------------- API Routes -------------------- */
app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/files", require("./routes/fileRoute"));

/* -------------------- Serve Client -------------------- */
const clientPath = path.resolve(__dirname, "..", "client", "dist"); // <- Correct absolute path
console.log("Serving client from:", clientPath);

app.use(express.static(clientPath));

app.get("*", (req, res) => {
  res.sendFile(path.join(clientPath, "index.html"), (err) => {
    if (err) {
      console.error("Error sending index.html:", err);
      res.status(500).send("index.html not found");
    }
  });
});

/* -------------------- Start Server -------------------- */
const PORT = Number(process.env.PORT || 5000);

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
})();
