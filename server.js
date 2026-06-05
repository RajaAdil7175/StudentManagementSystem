const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = "student_secret_key_12345";

// MongoDB connect
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log(err));

// Import Models
const Student = require("./models/studentModel");
const User = require("./models/userModel");
const Course = require("./models/courseModel");
const Attendance = require("./models/attendanceModel");
const Grade = require("./models/gradeModel");

// Middleware: Authenticate JWT Token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access token required" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
};

// ==========================================
// 1. AUTHENTICATION MODULE ENDPOINTS
// ==========================================

// REGISTER
app.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
    });
    await user.save();

    res.status(201).json({ message: "User registered successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// LOGIN
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET CURRENT USER PROFILE
app.get("/auth/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 2. STUDENT REGISTRY ENDPOINTS
// ==========================================

// CREATE
app.post("/students", async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.send(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// READ ALL
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.send(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE
app.put("/students/:id", async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.send(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE
app.delete("/students/:id", async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    // Delete student's attendance & grades as well
    await Attendance.deleteMany({ studentId: req.params.id });
    await Grade.deleteMany({ studentId: req.params.id });
    res.send("Deleted");
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==========================================
// 3. COURSE MODULE ENDPOINTS
// ==========================================

// GET ALL COURSES
app.get("/courses", async (req, res) => {
  try {
    const courses = await Course.find();
    res.send(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE COURSE
app.post("/courses", async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    res.send(course);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE COURSE
app.delete("/courses/:id", async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.send("Deleted");
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==========================================
// 4. ATTENDANCE MODULE ENDPOINTS
// ==========================================

// GET BY STUDENT ID
app.get("/attendance/student/:studentId", async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.studentId }).sort({ date: -1 });
    res.send(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// MARK/UPDATE ATTENDANCE
app.post("/attendance", async (req, res) => {
  try {
    const { studentId, date, status, remarks } = req.body;
    if (!studentId || !date || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Normalize date to midnight UTC
    const dateObj = new Date(date);
    dateObj.setUTCHours(0, 0, 0, 0);

    const updated = await Attendance.findOneAndUpdate(
      { studentId, date: dateObj },
      { status, remarks },
      { new: true, upsert: true }
    );
    res.send(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==========================================
// 5. GRADES MODULE ENDPOINTS
// ==========================================

// GET GRADES BY STUDENT ID
app.get("/grades/student/:studentId", async (req, res) => {
  try {
    const grades = await Grade.find({ studentId: req.params.studentId });
    res.send(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ADD/CREATE GRADE
app.post("/grades", async (req, res) => {
  try {
    const { studentId, subject, score, grade, remarks } = req.body;
    if (!studentId || !subject || score === undefined || !grade) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newGrade = new Grade({ studentId, subject, score, grade, remarks });
    await newGrade.save();
    res.send(newGrade);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE GRADE
app.delete("/grades/:id", async (req, res) => {
  try {
    await Grade.findByIdAndDelete(req.params.id);
    res.send("Deleted");
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// SERVER
app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});