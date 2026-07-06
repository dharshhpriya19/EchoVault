const User = require("../models/User");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn: "30d"
    }
  );
};

exports.registerUser = async (req, res) => {
  try {
    const { username, email, password } =
      req.body;

    const userExists = await User.findOne({
      email
    });

    if (userExists) {
      return res.status(400).json({
        message: "User Exists"
      });
    }

    const salt = await bcrypt.genSalt(10);

    const hashedPassword = await bcrypt.hash(
      password,
      salt
    );

    const user = await User.create({
      username,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (
      user &&
      (await bcrypt.compare(
        password,
        user.password
      ))
    ) {
      res.json({
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({
        message: "Invalid Credentials"
      });
    }
  } catch (error) {
    res.status(500).json(error);
  }
};