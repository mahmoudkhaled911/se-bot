require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

let conn;
app.use(async (req, res, next) => {
  try {
    conn = conn || mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    await conn;
    next();
  } catch (e) {
    conn = null;
    res.status(500).json({ msg: "DB: " + e.message });
  }
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/projects", require("./routes/projects"));
app.get("/", (req, res) => res.send("SE-Bot API running"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("DB error:", err.message));

if (!process.env.VERCEL) app.listen(process.env.PORT || 5000, () =>
  console.log("Server on port " + (process.env.PORT || 5000))
);
module.exports = app;
