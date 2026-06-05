const mongoose = require("mongoose");
const Course = require("../backend/models/courseModel");

async function run() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/studentDB");
    console.log("Connected to MongoDB ✅");
    const courses = await Course.find();
    console.log("Courses in DB:", courses);
  } catch (error) {
    console.error("Database error:", error);
  } finally {
    await mongoose.disconnect();
  }
}
run();
