const mongoose = require('mongoose');

// 1. Setup the Schema
const jobSchema = new mongoose.Schema({
    title: String,
    company: String,
    location: String,
    salary: String,
    skillsRequired: [String],
    jobType: String,      
    experience: String,   
    description: String,
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
});

const Job = mongoose.model('Job', jobSchema);

// 2. Main Execution Function
const runFix = async () => {
    console.log("⏳ Attempting to connect to MongoDB...");

    try {
        // Force IPv4 (127.0.0.1) to avoid localhost issues
        await mongoose.connect('mongodb://127.0.0.1:27017/jobportal');
        console.log("✅ Connected to MongoDB!");

        // 3. Update the Jobs
        const jobs = await Job.find({});
        console.log(`📂 Found ${jobs.length} jobs in the database.`);

        const types = ["Full Time", "Part Time", "Internship", "Contract", "Freelance"];
        const exps = ["Fresher", "0-1 Years", "1-3 Years", "3-5 Years", "5+ Years", "Expert"];

        for (let job of jobs) {
            const randomType = types[Math.floor(Math.random() * types.length)];
            const randomExp = exps[Math.floor(Math.random() * exps.length)];
            const skill = (job.skillsRequired && job.skillsRequired.length > 0) ? job.skillsRequired[0] : "Tech";

            job.jobType = randomType;
            job.experience = randomExp;
            job.description = `We are looking for a passionate ${job.title} to join our team at ${job.company}. The ideal candidate should have strong experience in ${skill} and be ready to work in a fast-paced environment. This is a ${job.location} based role offering competitive compensation.`;

            await job.save();
        }

        console.log("🎉 SUCCESS! All jobs have been updated.");
        process.exit(0);

    } catch (error) {
        console.error("❌ ERROR:", error);
        process.exit(1);
    }
};

runFix();