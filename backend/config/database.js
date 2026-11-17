const mongoose = require("mongoose");
const app = require("../server");
const ApiError = require("../utils/ApiError");

const connectDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);    
        console.log("Connection successful!");   
    } catch (err) {
        throw new ApiError(500, "Couldn't connect to database server!");
    }
}

module.exports = { connectDatabase };