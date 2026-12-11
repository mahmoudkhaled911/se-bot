const mongoose = require("mongoose");
const s = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    role: { type: String, enum: ["user", "bot"] },
    content: String,
  },
  { timestamps: true }
);
module.exports = mongoose.model("Message", s);
