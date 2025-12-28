const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const { connectDB } = require("./config/db");

dotenv.config();

const app = express();

app.use(cors({ origin: "*", credentials: false }));;
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.get("/", (req, res) => res.json({ ok: true, name: "Drive Uploader API" }));

app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/files", require("./routes/fileRoute"));

const PORT = Number(process.env.PORT || 5000);

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
  } catch (e) {
    console.error("❌ Failed to start server:", e);
    process.exit(1);
  }
})();
