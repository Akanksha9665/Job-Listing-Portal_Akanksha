const mongoose = require('mongoose');

const MONGO_URI = "mongodb+srv://akankshajannawar6_db_user:Akanksha123@cluster0.cvndlhr.mongodb.net/careerconnect?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDB..."))
    .catch(err => console.error("❌ Connection error:", err));

// SCHEMAS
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
    reviews: [{ 
        user: String,
        rating: Number,
        comment: String,
        date: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
});

const ApplicationSchema = new mongoose.Schema({
    studentId: String,
    studentName: String,
    jobId: String,
    jobTitle: String,
    company: String,
    status: { type: String, default: "Applied" },
    aiScore: Number,
    resume: String,
    date: { type: Date, default: Date.now }
});

const Job = mongoose.model('Job', jobSchema);
const Application = mongoose.model('Application', ApplicationSchema);

const roleSkills = {
    "Software Engineer": ["Java", "C++", "System Design", "Algorithms", "SQL", "Git"],
    "Frontend Developer": ["React.js", "HTML5", "CSS3", "JavaScript", "Tailwind CSS", "Redux"],
    "Backend Developer": ["Node.js", "Express.js", "MongoDB", "REST APIs", "Python", "Docker"],
    "Full Stack Developer": ["MERN Stack", "JavaScript", "AWS", "Docker", "Next.js", "TypeScript"],
    "Data Scientist": ["Python", "Machine Learning", "TensorFlow", "Pandas", "SQL", "Data Visualization"],
    "UI/UX Designer": ["Figma", "Adobe XD", "Wireframing", "Prototyping", "User Research", "Sketch"],
    "Product Manager": ["Product Strategy", "Agile", "Scrum", "Jira", "Roadmapping", "Market Research"],
    "DevOps Engineer": ["AWS", "Kubernetes", "Docker", "CI/CD", "Linux", "Jenkins"],
    "QA Tester": ["Selenium", "Manual Testing", "Java", "Jira", "Automation", "Bug Tracking"],
    "Mobile App Developer": ["React Native", "Flutter", "Android Studio", "Swift", "Firebase", "Kotlin"],
    "Cyber Security Analyst": ["Network Security", "Ethical Hacking", "Linux", "Python", "Cryptography", "Firewalls"],
    "Business Analyst": ["SQL", "Excel", "Tableau", "PowerBI", "Data Modeling", "Communication"]
};

const companies = ["Google", "Microsoft", "Amazon", "Infosys", "TCS", "Wipro", "Accenture", "Flipkart", "Swiggy", "Zomato", "Paytm", "Netflix", "Adobe", "Oracle", "Cisco"];
const locations = ["Remote", "Bangalore", "Pune", "Hyderabad", "Mumbai", "Delhi NCR", "Chennai"];
const studentNames = ["Amit Sharma", "Priya Verma", "Rahul Singh", "Sneha Gupta", "Vikram Patel", "Anjali Nair"];

const seedDB = async () => {
    try {
        console.log("🧹 Cleaning old data...");
        await Job.deleteMany({}); 
        await Application.deleteMany({}); 

        console.log("🚀 Generating Jobs...");
        const jobs = [];
        const titles = Object.keys(roleSkills);

        for (let i = 0; i < 50; i++) { 
            const selectedTitle = titles[Math.floor(Math.random() * titles.length)];
            const relevantSkills = roleSkills[selectedTitle];
            
            // Strictly select 3-4 skills as an Array
            const selectedSkills = [...relevantSkills]
                .sort(() => 0.5 - Math.random())
                .slice(0, 4);

            jobs.push({
                title: selectedTitle,
                company: companies[Math.floor(Math.random() * companies.length)],
                location: locations[Math.floor(Math.random() * locations.length)],
                salary: "₹10-15 LPA",
                skillsRequired: selectedSkills,
                jobType: "Full Time",
                experience: "1-3 Years",
                description: `Looking for a ${selectedTitle}.`,
                vacancies: 5
            });
        }
        await Job.insertMany(jobs);
        console.log("✅ Jobs Seeded.");
        process.exit();
    } catch (err) {
        console.log(err);
        process.exit(1);
    }
};

seedDB();