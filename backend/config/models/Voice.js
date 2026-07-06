const mongoose = require("mongoose");

const voiceSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    audio: String,

    unlockDate: Date
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Voice", voiceSchema);