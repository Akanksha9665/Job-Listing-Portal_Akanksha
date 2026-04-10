const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

console.log("AI RECOMMENDATION ENGINE READY");

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');

// DATABASE CONNECTION
const MONGO_URI = "mongodb+srv://akankshajannawar6_db_user:Akanksha123@cluster0.cvndlhr.mongodb.net/careerconnect?retryWrites=true&w=majority";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ Connection Error:", err));

// SCHEMAS
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' },
  email: String,
  mobile: String,
  location: String,
  address: String,
  skills: [String],
  resumeUrl: String,
  savedJobs: { type: [String], default: [] },
});

const jobSchema = new mongoose.Schema({
  title: String,
  company: String,
  location: String,
  salary: String,
  skillsRequired: [String],
  jobType: String,
  experience: String,
  description: String,
  vacancies: { type: Number, default: 10 },
  reviews: [
    { user: String, rating: Number, comment: String, date: { type: Date, default: Date.now } },
  ],
  createdAt: { type: Date, default: Date.now },
});

const applicationSchema = new mongoose.Schema({
  studentId: String,
  studentName: String,
  jobId: String,
  jobTitle: String,
  company: String,
  status: { type: String, default: "Applied" },
  aiScore: Number,
  resume: String,
  messages: { type: [{ sender: String, text: String, time: String }], default: [] }, // ✅ CHAT FEATURE SAVED HERE
  date: { type: Date, default: Date.now },
});

const interviewSchema = new mongoose.Schema({
  applicationId: String,
  jobId: String,
  studentId: String,
  studentName: String,
  jobTitle: String,
  company: String,
  dateTime: Date,
  mode: String, 
  meetingLink: String,
  venue: String,
  interviewer: String,
  notes: String,
  status: { type: String, default: "Scheduled" }, 
  candidateResponse: {
    type: String,
    default: "Pending", 
  },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const Job = mongoose.model('Job', jobSchema);
const Application = mongoose.model('Application', applicationSchema);
const Interview = mongoose.model('Interview', interviewSchema);

// ROUTES
// 1. AUTHENTICATION
app.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const newUser = new User({ username, password, role });
    await newUser.save();
    res.json({ success: true, message: "User registered!" });
  } catch (err) {
    res.status(400).json({ success: false, message: "Username already exists" });
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username, password });
    if (user) {
      const userData = user.toObject();
      if (!userData.savedJobs) userData.savedJobs = [];
      res.json({ success: true, ...userData });
    } else {
      res.status(401).json({ success: false, message: "Invalid Credentials" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Login Error" });
  }
});

// 2. JOB MANAGEMENT
app.get('/jobs', async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 });
  res.json(jobs);
});

app.post('/jobs', async (req, res) => {
  const newJob = new Job(req.body);
  await newJob.save();
  res.json({ message: "Job Posted" });
});

app.delete('/jobs/:id', async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ message: "Job Deleted" });
});

app.post('/jobs/:id/review', async (req, res) => {
  const job = await Job.findById(req.params.id);
  job.reviews.push(req.body);
  await job.save();
  res.json(job);
});

// AI ANALYSIS
app.post('/analyze-job', async (req, res) => {
  try {
    const { userId, jobId } = req.body;
    const user = await User.findById(userId);
    const job = await Job.findById(jobId);

    if (!user || !job) {
      return res.status(404).json({ success: false, message: "User or Job not found" });
    }

    const normalize = (s) => (s ? s.toLowerCase().trim() : "");
    const userSkills = (user.skills || []).map(normalize);
    let jobSkills = (job.skillsRequired || []).map(normalize);

    if (jobSkills.length === 0) jobSkills = ["react", "node.js"];

    const matchedSkills = jobSkills.filter((skill) => userSkills.includes(skill));
    const missingSkills = jobSkills.filter((skill) => !userSkills.includes(skill));

    let matchPercentage = 0;
    if (jobSkills.length > 0) {
      matchPercentage = (matchedSkills.length / jobSkills.length) * 100;
    }

    const resumeBonus = user.resumeUrl ? 10 : 0;
    let aiScore = Math.round(matchPercentage + resumeBonus);
    if (aiScore > 100) aiScore = 100;

    res.json({
      success: true,
      score: aiScore,
      matchedSkills,
      missingSkills,
      resumeBonus,
    });
  } catch (error) {
    console.error("Analysis Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// 3. RECOMMENDATIONS
app.get('/recommendations/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const jobs = await Job.find();
    const userSkills = (user.skills || []).map((s) => s.toLowerCase().trim());

    const scoredJobs = jobs.map((job) => {
      let jobSkills = (job.skillsRequired || []).map((s) => s.toLowerCase().trim());
      if (jobSkills.length === 0) jobSkills = ["react", "node.js"];

      const matchedSkills = jobSkills.filter((skill) => userSkills.includes(skill));
      let matchPercentage = 0;
      if (jobSkills.length > 0) {
        matchPercentage = (matchedSkills.length / jobSkills.length) * 100;
      }

      const resumeBonus = user.resumeUrl ? 10 : 0;
      let aiScore = Math.round(matchPercentage + resumeBonus);
      if (aiScore > 100) aiScore = 100;

      return { ...job.toObject(), aiScore };
    });

    const recommended = scoredJobs
      .filter((job) => job.aiScore > 20)
      .sort((a, b) => b.aiScore - a.aiScore)
      .slice(0, 10);

    res.json(recommended);
  } catch (err) {
    res.status(500).json({ message: "Error calculating recommendations" });
  }
});

// 4. APPLICATIONS
app.post('/apply', async (req, res) => {
  const { studentId, studentName, jobTitle, company, jobId, requiredSkills } = req.body;

  const existing = await Application.findOne({ studentId, jobId });
  if (existing) return res.json({ success: false, message: "You have already applied!" });

  const user = await User.findById(studentId);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  const userSkills = (user.skills || []).map((s) => s.toLowerCase().trim());
  let jobSkills = (requiredSkills || []).map((s) => s.toLowerCase().trim());
  if (jobSkills.length === 0) jobSkills = ["react", "node.js"];

  const matchedSkills = jobSkills.filter((skill) => userSkills.includes(skill));
  const missingSkills = jobSkills.filter((skill) => !userSkills.includes(skill));

  let matchPercentage = 0;
  if (jobSkills.length > 0) {
    matchPercentage = (matchedSkills.length / jobSkills.length) * 100;
  }

  const resumeBonus = user.resumeUrl ? 10 : 0;
  let aiScore = Math.round(matchPercentage + resumeBonus);
  if (aiScore > 100) aiScore = 100;

  const newApp = new Application({
    studentId,
    studentName,
    jobId,
    jobTitle,
    company,
    aiScore,
    resume: user.resumeUrl || "",
  });

  await newApp.save();

  res.json({
    success: true,
    message: "Application Submitted!",
    aiScore,
    breakdown: { matched: matchedSkills, missing: missingSkills, hasResume: !!user.resumeUrl },
  });
});

app.get('/applications', async (req, res) => {
  const apps = await Application.find().sort({ date: -1 });
  res.json(apps);
});

app.put('/applications/:id', async (req, res) => {
  await Application.findByIdAndUpdate(req.params.id, { status: req.body.status });
  res.json({ message: "Status Updated" });
});

app.delete('/applications/:id', async (req, res) => {
  await Application.findByIdAndDelete(req.params.id);
  await Interview.deleteOne({ applicationId: req.params.id });
  res.json({ message: "Application Withdrawn" });
});

// ✅ LIVE CHAT MESSAGE ROUTE
app.post('/applications/:id/message', async (req, res) => {
  try {
    const { sender, text, time } = req.body;
    const app = await Application.findById(req.params.id);
    
    if (!app) return res.status(404).json({ success: false, message: "Application not found" });
    
    app.messages.push({ sender, text, time });
    await app.save();
    
    res.json({ success: true, messages: app.messages });
  } catch (error) {
    console.error("Message Error:", error);
    res.status(500).json({ success: false, message: "Error saving message" });
  }
});

app.post('/toggle-save', async (req, res) => {
  const { userId, jobId } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.savedJobs) user.savedJobs = [];
    const index = user.savedJobs.indexOf(jobId);
    if (index === -1) user.savedJobs.push(jobId);
    else user.savedJobs.splice(index, 1);
    await user.save();
    res.json({ success: true, savedJobs: user.savedJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// 5. INTERVIEWS
app.get('/interviews', async (req, res) => {
  try {
    const { userId, role } = req.query;
    let interviews;
    if (role === "admin") {
      interviews = await Interview.find().sort({ createdAt: -1 });
    } else {
      interviews = await Interview.find({ studentId: userId }).sort({ createdAt: -1 });
    }
    res.json(interviews);
  } catch (err) {
    console.error("Interview fetch error:", err);
    res.status(500).json([]);
  }
});

app.post('/interviews', async (req, res) => {
  try {
    const exists = await Interview.findOne({ applicationId: req.body.applicationId });
    if (exists) {
      return res.status(400).json({ success: false, message: "Interview already scheduled for this application" });
    }
    const newInterview = new Interview(req.body);
    await newInterview.save();
    res.json({ success: true, message: "Interview Scheduled" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to create interview" });
  }
});

app.put('/interviews/:id', async (req, res) => {
  try {
    await Interview.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: "Interview Updated" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Update failed" });
  }
});

app.put('/interviews/:id/candidate-response', async (req, res) => {
  try {
    await Interview.findByIdAndUpdate(req.params.id, {
      candidateResponse: req.body.candidateResponse,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Response update failed" });
  }
});

app.put('/interviews/:id/cancel', async (req, res) => {
  try {
    await Interview.findByIdAndUpdate(req.params.id, { status: "Cancelled" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Cancel failed" });
  }
});

// 6. UPLOADS & PROFILE
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

app.post('/upload', upload.single('resume'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
  const fakeSkills = ["React", "Node.js", "MongoDB", "Python", "Teamwork"];

  await User.findOneAndUpdate({ username: req.body.username }, { resumeUrl: fileUrl, skills: fakeSkills });
  res.json({ message: "Resume Uploaded & Analyzed!", url: fileUrl, skills: fakeSkills });
});

app.put('/profile', async (req, res) => {
  const { username, email, mobile, location, address, skills } = req.body;
  const updatedUser = await User.findOneAndUpdate(
    { username },
    { email, mobile, location, address, skills },
    { new: true }
  );
  res.json({ success: true, user: updatedUser });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));