const Journal = require("../models/Journal");

const Sentiment = require("sentiment");

const sentiment = new Sentiment();

exports.createJournal = async (req, res) => {
  try {
    const { text } = req.body;

    const result = sentiment.analyze(text);

    let mood = "Neutral";

    if (result.score > 2) {
      mood = "Happy";
    } else if (result.score < -2) {
      mood = "Sad";
    }

    let reflection =
      "You are emotionally balanced.";

    if (mood === "Happy") {
      reflection =
        "You seem happier today.";
    }

    if (mood === "Sad") {
      reflection =
        "Take care of yourself emotionally.";
    }

    const journal = await Journal.create({
      user: req.user,
      text,
      mood,
      reflection
    });

    res.status(201).json(journal);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getJournals = async (req, res) => {
  try {
    const journals = await Journal.find({
      user: req.user
    });

    res.json(journals);
  } catch (error) {
    res.status(500).json(error);
  }
};