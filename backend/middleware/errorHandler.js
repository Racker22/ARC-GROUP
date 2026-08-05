module.exports = (err, req, res, next) => {

  console.error("====================================");
  console.error("ERROR");
  console.error("Time :", new Date().toISOString());
  console.error("Route:", req.method, req.originalUrl);
  console.error("Message:", err.message);
  console.error("Stack:");
  console.error(err.stack);
  console.error("====================================");

  // Prisma Unique Constraint
  if (err.code === "P2002") {

    return res.status(409).json({

      success: false,

      message: "Duplicate record already exists.",

      field: err.meta?.target || [],

    });

  }

  // Prisma Record Not Found
  if (err.code === "P2025") {

    return res.status(404).json({

      success: false,

      message: "Requested record not found.",

    });

  }

  // Validation Error
  if (err.name === "ValidationError") {

    return res.status(400).json({

      success: false,

      message: err.message,

    });

  }

  // JWT Error
  if (err.name === "JsonWebTokenError") {

    return res.status(401).json({

      success: false,

      message: "Invalid authentication token.",

    });

  }

  // Token Expired
  if (err.name === "TokenExpiredError") {

    return res.status(401).json({

      success: false,

      message: "Authentication token has expired.",

    });

  }

  // Multer Error
  if (err.name === "MulterError") {

    return res.status(400).json({

      success: false,

      message: err.message,

    });

  }

  // Default
  res.status(err.status || 500).json({

    success: false,

    message: err.message || "Internal Server Error",

  });

};