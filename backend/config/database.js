const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const config = require("./index");

const connectDatabase = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI, { family: 4 });
    console.log("Connected to MongoDB.");
  } catch (error) {
    throw new ApiError(500, "Couldn't connect to database server.", {
      code: "DATABASE_CONNECTION_FAILED",
      cause: error,
    });
  }
};

module.exports = { connectDatabase };
