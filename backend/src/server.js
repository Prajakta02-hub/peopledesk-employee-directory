require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initializeDatabase } = require("./config/db");
const employeeRoutes = require("./routes/employees");

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",").map((origin) => origin.trim());

app.use(cors({
  origin(origin, callback) {
    // Allow tools such as curl/Postman (which may send no Origin header).
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Employee Directory API is running." });
});
app.use("/api/employees", employeeRoutes);

app.use((error, _req, res, _next) => {
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ message: "An employee with this email already exists." });
  }
  if (error.message === "Origin not allowed by CORS") {
    return res.status(403).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "Something went wrong on the server." });
});

const PORT = Number(process.env.PORT || 5000);

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
    console.log("MySQL connected and employees table is ready.");
  })
  .catch((error) => {
    console.error("Could not initialize MySQL. Check backend/.env and ensure MySQL is running.", error.message);
    process.exit(1);
  });
