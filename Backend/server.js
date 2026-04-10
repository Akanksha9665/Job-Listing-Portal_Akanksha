const express = require('express'); // Import the library
const app = express(); // Initialize the app
const PORT = 5000;

app.use(express.json()); // Allow the app to read JSON "letters"

// A "Job List" - Imagine this is a notebook where we write jobs
let jobs = [
    { id: 1, title: "Web Developer", company: "Tech Kids", location: "Remote" },
    { id: 2, title: "App Designer", company: "Creative Minds", location: "New York" }
];

// This is a "Door" (Route). When someone visits, they see the jobs.
app.get('/api/jobs', (req, res) => {
    res.json(jobs);
});

app.listen(PORT, () => {
    console.log(`The Brain is working at http://localhost:${PORT}`);
});