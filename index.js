const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Routes
const actsRoute = require("./routes/acts");
const sectionsRoute = require("./routes/sections");
const bookmarksRoute = require("./routes/bookmarks");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/acts", actsRoute);
app.use("/api/sections", sectionsRoute);
app.use("/api/bookmarks", bookmarksRoute);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
