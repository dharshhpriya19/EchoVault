const mongoose = require("mongoose");

const journalSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    text: String,

    mood: String,

    reflection: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Journal", journalSchema);