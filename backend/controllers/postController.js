const Post = require("../models/Post");

exports.createPost = async (req, res) => {
  try {
    const { text, anonymous } = req.body;

    const post = await Post.create({
      user: req.user,
      text,
      anonymous
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({
      createdAt: -1
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json(error);
  }
};