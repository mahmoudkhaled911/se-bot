const mongoose = require("mongoose");
const s = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    number: Number,
    srs: Object,
    diagrams: Object,
    entities: Array,
  },
  { timestamps: true }
);
module.exports = mongoose.model("Version", s);
