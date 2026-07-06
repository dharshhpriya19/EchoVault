const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const morgan = require("morgan");

dotenv.config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const journalRoutes = require("./routes/journalRoutes");
const voiceRoutes = require("./routes/voiceRoutes");
const postRoutes = require("./routes/postRoutes");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/journal", journalRoutes);
app.use("/api/voice", voiceRoutes);
app.use("/api/posts", postRoutes);

app.get("/", (req, res) => {
  res.send("EchoVault API Running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});