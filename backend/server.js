const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// -------------------------------------------------------------------------
// 1. SERVE FRONTEND FILES
// -------------------------------------------------------------------------
// This tells the server: "Go up one folder (..), then into 'frontend'"
const frontendPath = path.join(__dirname, "../frontend");

app.use(express.static(frontendPath));

// -------------------------------------------------------------------------
// 2. CONNECT DATABASE
// -------------------------------------------------------------------------
connectDB();

// -------------------------------------------------------------------------
// 3. API ROUTES
// -------------------------------------------------------------------------
app.use("/api", require("./routes/appRoutes"));

// -------------------------------------------------------------------------
// 4. FALLBACK ROUTE (Fixes "Cannot GET /" error)
// -------------------------------------------------------------------------
// If the URL is not an API call, send the frontend HTML file
// Use regular expression /.*/ to match all routes
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

// -------------------------------------------------------------------------
// 5. START SERVER
// -------------------------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`))