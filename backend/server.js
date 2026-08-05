require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

// ===============================
// Middlewares
// ===============================

app.use(cors({ origin: process.env.CLIENT_URL || "*" }));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// ===============================
// Static Files
// ===============================

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ===============================
// Health Check
// ===============================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ARC Backend Running 🚀",
    version: "1.0.0",
  });
});

// ===============================
// Routes
// ===============================

app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/dashboard",
  require("./routes/dashboardRoutes")
);

app.use(
  "/api/projects",
  require("./routes/projectRoutes")
);

app.use(
  "/api/towers",
  require("./routes/towerRoutes")
);

app.use(
  "/api/floors",
  require("./routes/floorRoutes")
);

app.use(
  "/api/units",
  require("./routes/unitRoutes")
);

app.use(
  "/api/unit-images",
  require("./routes/unitImageRoutes")
);

app.use(
  "/api/inventory",
  require("./routes/inventoryRoutes")
);

app.use(
  "/api/leads",
  require("./routes/leadRoutes")
);

app.use(
  "/api/site-visits",
  require("./routes/siteVisitRoutes")
);

app.use(
  "/api/customers",
  require("./routes/customerRoutes")
);

app.use(
  "/api/customer-documents",
  require("./routes/customerDocumentRoutes")
);

app.use(
  "/api/bookings",
  require("./routes/bookingRoutes")
);

app.use(
  "/api/payments",
  require("./routes/paymentRoutes")
);

app.use(
  "/api/upload",
  require("./routes/uploadRoutes")
);

// ===============================
// 404 Handler
// ===============================

app.use((req, res) => {

  res.status(404).json({

    success: false,

    message: `Route ${req.originalUrl} not found.`,

  });

});

// ===============================
// Global Error Handler
// ===============================

const errorHandler = require("./middleware/errorHandler");

app.use(errorHandler);

// ===============================
// Start Server
// ===============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log("===================================");

  console.log(`🚀 Server Running on Port ${PORT}`);

  console.log(`🌍 Environment : ${process.env.NODE_ENV || "development"}`);

  console.log(`📅 Started At : ${new Date().toLocaleString()}`);

  console.log("===================================");

});