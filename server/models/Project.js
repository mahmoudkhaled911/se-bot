const mongoose = require("mongoose");
const s = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: String,
  },
  { timestamps: true }
);
module.exports = mongoose.model("Project", s);
