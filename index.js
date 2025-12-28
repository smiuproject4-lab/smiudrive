const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const path = require("path");
const { default: mongoose } = require("mongoose");

dotenv.config();

const app = express();

/* -------------------- Middlewares -------------------- */
app.use(cors({ origin: "*", credentials: false }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

/* -------------------- API Routes -------------------- */
app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/files", require("./routes/fileRoute"));


app.use(express.static("client/dist"));

app.use("/*", (req, res) => {
  res.sendFile(path.join(path.resolve(), "client", "dist", "index.html"));
});


/* -------------------- Start Server -------------------- */
const Connect = async () => {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to db!");
  } catch (err) {
    throw err;
  }
};

console.log("Mongo URI:", process.env.MONGO_URI);


const PORT = process.env.PORT || 8500;

app.listen(PORT, () => {
  Connect();
  console.log("Running");
});
