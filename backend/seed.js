import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Project from "./models/Project.js";

dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("DB connected for seeding");
  // delete existing demo
  await User.deleteMany({ email: /testuser/ });
  await Project.deleteMany({ title: /Smart Waste/ });

  const hash = await bcrypt.hash("123456", 10);
  const user = new User({ name: "Demo User", email: "testuser@example.com", password: hash, department: "CS", year: "FY" });
  await user.save();

  const proj = new Project({
    title: "Smart Waste Management System",
    abstract: "IoT-based waste segregation and tracking system for smart cities.",
    techStack: ["Arduino","Node.js","React"],
    githubUrl: "https://github.com/example/smart-waste",
    uploader: user._id,
    members: [user._id]
  });
  await proj.save();

  console.log("Seeded demo user and project");
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
