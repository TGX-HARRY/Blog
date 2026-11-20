const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

const connectDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connection successful!");
    } catch (error) {
        throw new ApiError(500, "Couldn't connect to database server.", {
            code: "DATABASE_CONNECTION_FAILED",
            cause: error,
        });
    }
}

module.exports = { connectDatabase };