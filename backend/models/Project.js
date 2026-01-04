import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  abstract: String,
  description: String,
  problemStatement: String,
  futureEnhancements: String,
  techStack: [String],
  githubUrl: String,
  filename: String, // uploaded file name on server
  originalname: String,
  uploader: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    role: { type: String, enum: ["leader", "developer", "mentor"], default: "developer" },
    joinedAt: { type: Date, default: Date.now }
  }],
  pendingMembers: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    role: { type: String, enum: ["developer", "mentor"], default: "developer" },
    requestedAt: { type: Date, default: Date.now }
  }],
  activityLog: [
    {
      action: String,
      message: String,
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      timestamp: { type: Date, default: Date.now },
    },
  ],
  projectType: { type: String, enum: ["web", "mobile", "desktop", "iot", "ai/ml", "other"], default: "web" },
  year: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

projectSchema.index({ title: "text", abstract: "text", description: "text" });
projectSchema.index({ techStack: 1 });
projectSchema.index({ projectType: 1 });
projectSchema.index({ year: 1 });

export default mongoose.model("Project", projectSchema);
