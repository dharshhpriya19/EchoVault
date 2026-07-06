const Voice = require("../models/Voice");

exports.uploadVoice = async (req, res) => {
  try {
    const voice = await Voice.create({
      user: req.user,
      audio: req.file.path,
      unlockDate: req.body.unlockDate
    });

    res.status(201).json(voice);
  } catch (error) {
    res.status(500).json(error);
  }
};