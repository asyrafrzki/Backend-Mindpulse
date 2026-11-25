require("dotenv").config();

const express = require("express");
const cors = require("cors");

const journalRoutes = require("./routes/journalRoutes");
const authRoutes = require("./routes/authRoutes");
const burnoutRoutes = require("./routes/burnoutRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.use("/api/journals", journalRoutes);

app.use("/api/burnout", burnoutRoutes);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

server.timeout = 60000;