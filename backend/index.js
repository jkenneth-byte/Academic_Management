const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('./models/Student');
const User = require('./models/User');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = "secret123"; 

// Connect to MongoDB
// New (Fixes the connection error)
mongoose.connect('mongodb://127.0.0.1:27017/gradesys')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// --- MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- AUTH ROUTES ---

// REGISTER (UPDATED DEBUGGING)
app.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Basic Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();
    
    res.json({ message: "User registered" });
  } catch (err) {
    console.error("Register Error:", err); // <--- CHECK YOUR TERMINAL FOR THIS

    // Check for Duplicate Key Error (MongoDB Code 11000)
    if (err.code === 11000) {
      return res.status(400).json({ error: "Username or Email already exists" });
    }
    
    // Any other error
    res.status(500).json({ error: "Server Error. Check console for details." });
  }
});

// LOGIN
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });
    
    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ error: "Invalid password" });

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET);
    res.json({ token, username: user.username });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ error: "Server Error" });
  }
});

// --- STUDENT ROUTES ---

app.get('/students', authenticateToken, async (req, res) => {
  try {
    const students = await Student.find({ user_id: req.user.id }).sort({ fullname: 1 });
    res.json(students);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.get('/students/:id', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!student) return res.status(404).json({ message: "Not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.post('/students', authenticateToken, async (req, res) => {
  try {
    const subjects = ['English', 'Math', 'Science', 'MAPEH', 'A.P.', 'E.S.P.'];
    const initialGrades = subjects.map(sub => ({ subject: sub }));
    
    const newStudent = new Student({
      user_id: req.user.id,
      studentno: req.body.studentno,
      fullname: req.body.fullname,
      gradelevel: req.body.gradelevel,
      grades: initialGrades
    });
    
    const saved = await newStudent.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.put('/students/:id/grades', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!student) return res.status(404).json({ message: "Not found" });

    student.grades = req.body.grades;
    await student.save();
    res.json(student);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.put('/students/:id', authenticateToken, async (req, res) => {
  try {
    const { fullname, studentno, gradelevel } = req.body;
    const updatedStudent = await Student.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      { fullname, studentno, gradelevel },
      { new: true }
    );
    res.json(updatedStudent);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.delete('/students/:id', authenticateToken, async (req, res) => {
  try {
    await Student.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
});

app.listen(5000, () => console.log('Server running on port 5000'));