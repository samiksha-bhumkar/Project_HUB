import Project from "../models/Project.js";
import User from "../models/User.js";
import fs from "fs";
import path from "path";

const appendActivity = (project, { action, message, user }) => {
  if (!project.activityLog) project.activityLog = [];
  project.activityLog.push({
    action,
    message,
    user,
  
    timestamp: new Date(),
  });
};

// ========================== CHECK PROJECT SIMILARITY ==========================
const calculateSimilarity = (str1, str2) => {
  const words1 = str1.toLowerCase().split(/\s+/);
  const words2 = str2.toLowerCase().split(/\s+/);
  const set1 = new Set(words1);
  const set2 = new Set(words2);
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  return intersection.size / union.size;
};

// ========================== UPLOAD PROJECT ==========================
export const uploadProject = async (req, res) => {
  try {
    const { title, abstract, techStack = "", githubUrl = "", problemStatement = "", futureEnhancements = "", projectType = "web", year = "" } = req.body;

    // Validate GitHub URL if provided
    if (githubUrl && !githubUrl.match(/^https?:\/\/github\.com\/[\w\-\.]+\/[\w\-\.]+/)) {
      return res.status(400).json({ message: "Invalid GitHub URL format" });
    }

    // Check for similar projects
    const existingProjects = await Project.find({});
    const similarProjects = existingProjects
      .map(p => ({
        project: p,
        similarity: calculateSimilarity(title, p.title)
      }))
      .filter(item => item.similarity > 0.5)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);

    if (similarProjects.length > 0 && similarProjects[0].similarity > 0.7) {
      return res.status(400).json({ 
        message: "A similar project already exists", 
        similarProjects: similarProjects.map(sp => ({
          id: sp.project._id,
          title: sp.project.title,
          similarity: Math.round(sp.similarity * 100)
        }))
      });
    }

    const techArray =
      typeof techStack === "string"
        ? techStack.split(",").map((s) => s.trim()).filter(Boolean)
        : techStack;

    const proj = new Project({
      title,
      abstract,
      problemStatement,
      futureEnhancements,
      techStack: techArray,
      githubUrl: githubUrl || undefined,
      projectType,
      year,
      uploader: req.user.id,
      filename: req.file ? req.file.filename : undefined,
      originalname: req.file ? req.file.originalname : undefined,
      members: [{
        user: req.user.id,
        role: "leader",
        joinedAt: new Date()
      }],
      activityLog: [
        {
          action: "create",
          message: `${req.user.name || "Owner"} created this project`,
          user: req.user.id,
        },
      ],
    });

    await proj.save();
    
    // Emit socket event for new project
    const io = req.app.get('io');
    if (io) {
      const user = await User.findById(req.user.id);
      io.emit("projectUploaded", {
        projectId: proj._id,
        projectTitle: proj.title,
        userName: user?.name || "Unknown"
      });
    }
    
    // Return warning if similar projects found
    if (similarProjects.length > 0) {
      res.json({ 
        message: "Project uploaded", 
        project: proj,
        warning: "Similar projects found",
        similarProjects: similarProjects.map(sp => ({
          id: sp.project._id,
          title: sp.project.title,
          similarity: Math.round(sp.similarity * 100)
        }))
      });
    } else {
      res.json({ message: "Project uploaded", project: proj });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== LIST PROJECTS ==========================
export const listProjects = async (req, res) => {
  try {
    const { techStack, projectType, year, search, sortBy = "createdAt" } = req.query;
    
    let query = {};
    
    // Filter by tech stack
    if (techStack) {
      query.techStack = { $in: techStack.split(",").map(t => t.trim()) };
    }
    
    // Filter by project type
    if (projectType) {
      query.projectType = projectType;
    }
    
    // Filter by year
    if (year) {
      query.year = year;
    }
    
    // Search in title, abstract, description
    if (search) {
      query.$text = { $search: search };
    }
    
    let sortQuery = {};
    if (sortBy === "createdAt") sortQuery = { createdAt: -1 };
    else if (sortBy === "title") sortQuery = { title: 1 };
    else if (sortBy === "updatedAt") sortQuery = { updatedAt: -1 };
    
    const projects = await Project.find(query)
      .populate("uploader", "name email")
      .populate("members.user", "name email")
      .populate("pendingMembers.user", "name email")
      .sort(sortQuery);

    res.json(
      projects.map((project) => {
        const obj = project.toObject();
        obj.teamMembers = obj.members;
        obj.participantCount = obj.members?.length || 0;
        return obj;
      })
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== GET PROJECT STATS ==========================
export const getProjectStats = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments();
    const projectsByType = await Project.aggregate([
      { $group: { _id: "$projectType", count: { $sum: 1 } } }
    ]);
    const projectsByYear = await Project.aggregate([
      { $group: { _id: "$year", count: { $sum: 1 } } }
    ]);
    const topTechStacks = await Project.aggregate([
      { $unwind: "$techStack" },
      { $group: { _id: "$techStack", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    const recentProjects = await Project.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("uploader", "name email");

    res.json({
      totalProjects,
      projectsByType,
      projectsByYear,
      topTechStacks,
      recentProjects
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== SUGGEST TECH STACK ==========================
export const suggestTechStack = async (req, res) => {
  try {
    const { title } = req.query;
    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    // Tech stack mapping based on keywords
    const techMap = {
      "web": ["HTML", "CSS", "JavaScript", "React", "Node.js", "Express", "MongoDB"],
      "mobile": ["React Native", "Flutter", "Swift", "Kotlin", "Firebase"],
      "ai": ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "OpenCV"],
      "ml": ["Python", "TensorFlow", "PyTorch", "Pandas", "NumPy"],
      "iot": ["Arduino", "Raspberry Pi", "C++", "Python", "MQTT"],
      "desktop": ["Electron", "Java", "C#", "Python", "Qt"],
      "database": ["MongoDB", "PostgreSQL", "MySQL", "Redis"],
      "cloud": ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes"]
    };

    const titleLower = title.toLowerCase();
    const suggestions = new Set();

    // Check for keywords
    if (titleLower.includes("web") || titleLower.includes("website") || titleLower.includes("app")) {
      techMap.web.forEach(t => suggestions.add(t));
    }
    if (titleLower.includes("mobile") || titleLower.includes("android") || titleLower.includes("ios")) {
      techMap.mobile.forEach(t => suggestions.add(t));
    }
    if (titleLower.includes("ai") || titleLower.includes("artificial intelligence")) {
      techMap.ai.forEach(t => suggestions.add(t));
    }
    if (titleLower.includes("machine learning") || titleLower.includes("ml")) {
      techMap.ml.forEach(t => suggestions.add(t));
    }
    if (titleLower.includes("iot") || titleLower.includes("internet of things") || titleLower.includes("arduino")) {
      techMap.iot.forEach(t => suggestions.add(t));
    }
    if (titleLower.includes("database") || titleLower.includes("data")) {
      techMap.database.forEach(t => suggestions.add(t));
    }

    // Default suggestions if no match
    if (suggestions.size === 0) {
      techMap.web.forEach(t => suggestions.add(t));
    }

    res.json({ suggestions: Array.from(suggestions) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== GENERATE AI SUMMARY ==========================
export const generateSummary = async (req, res) => {
  try {
    const { title, techStack, problemStatement } = req.body;

    // Simple AI-like summary generation (can be replaced with actual AI API)
    let summary = `This project "${title}" `;
    
    if (problemStatement) {
      summary += `addresses the problem of ${problemStatement}. `;
    } else {
      summary += `aims to provide a solution for modern challenges. `;
    }

    if (techStack && techStack.length > 0) {
      const techList = Array.isArray(techStack) ? techStack.join(", ") : techStack;
      summary += `Built using ${techList}, `;
    }

    summary += `this project demonstrates innovative approaches to solving real-world problems through technology. `;
    summary += `It leverages modern development practices and best practices in software engineering to deliver a robust and scalable solution.`;

    res.json({ abstract: summary });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== GET ONE PROJECT ==========================
export const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("uploader", "name email")
      .populate("members.user", "name email")
      .populate("pendingMembers.user", "name email");

    if (!project) return res.status(404).json({ message: "Project not found" });

    const obj = project.toObject();
    obj.teamMembers = obj.members;
    obj.participantCount = obj.members?.length || 0;
    res.json(obj);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== REGISTER PROJECT (Request to Join) ==========================
export const registerProject = async (req, res) => {
  try {
    const { projectId, role = "developer" } = req.body;

    const proj = await Project.findById(projectId).populate("uploader", "name email");
    if (!proj) return res.status(404).json({ message: "Project not found" });

    // Check if user is already a member
    const isMember = proj.members.some(m => m.user.toString() === req.user.id.toString());
    if (isMember) {
      return res.status(400).json({ message: "You are already a member of this project" });
    }

    // Check if user already has a pending request
    const hasPendingRequest = proj.pendingMembers?.some(m => m.user.toString() === req.user.id.toString());
    if (hasPendingRequest) {
      return res.status(400).json({ message: "You already have a pending request for this project" });
    }

    // Add to pending members (requires leader approval)
    if (!proj.pendingMembers) {
      proj.pendingMembers = [];
    }
    proj.pendingMembers.push({
      user: req.user.id,
      role: role,
      requestedAt: new Date()
    });
    appendActivity(proj, {
      action: "request_join",
      message: `${req.user.name || "A user"} requested to join`,
      user: req.user.id,
    });
    await proj.save();

    // Emit socket event for member request
    const io = req.app.get('io');
    if (io) {
      const requestingUser = await User.findById(req.user.id);
      const owner = await User.findById(proj.uploader);
      io.to(proj.uploader.toString()).emit("memberRequest", {
        projectId: proj._id,
        projectTitle: proj.title,
        userName: requestingUser?.name || "Unknown",
        userId: req.user.id
      });
    }

    res.json({ 
      message: "Request sent to project leader. Waiting for approval.",
      requiresApproval: true
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== APPROVE/REJECT MEMBER REQUEST ==========================
export const handleMemberRequest = async (req, res) => {
  try {
    const { projectId, userId, action } = req.body; // action: "approve" or "reject"

    const proj = await Project.findById(projectId);
    if (!proj) return res.status(404).json({ message: "Project not found" });

    // Check if user is project leader or admin
    const user = await User.findById(req.user.id);
    const isOwner = proj.uploader.toString() === req.user.id.toString();
    const isAdmin = user?.role === "admin";
    const isLeader = proj.members.some(m => m.user.toString() === req.user.id.toString() && m.role === "leader");

    if (!isOwner && !isAdmin && !isLeader) {
      return res.status(403).json({ message: "Only project leader or admin can approve requests" });
    }

    // Find and remove from pending
    const pendingIndex = proj.pendingMembers?.findIndex(m => m.user.toString() === userId);
    if (pendingIndex === -1 || pendingIndex === undefined) {
      return res.status(404).json({ message: "Request not found" });
    }

    const pendingMember = proj.pendingMembers[pendingIndex];
    proj.pendingMembers.splice(pendingIndex, 1);

    if (action === "approve") {
      const approvedUser = await User.findById(pendingMember.user);
      // Add to members
      proj.members.push({
        user: pendingMember.user,
        role: pendingMember.role,
        joinedAt: new Date()
      });
      appendActivity(proj, {
        action: "member_joined",
        message: `${approvedUser?.name || "Member"} joined the project`,
        user: pendingMember.user,
      });
      await proj.save();
      
      // Emit socket event
      const io = req.app.get('io');
      if (io) {
        const payload = {
          projectId: proj._id,
          projectTitle: proj.title,
          userName: approvedUser?.name || "Unknown",
          userId: pendingMember.user,
        };
        io.to(proj._id.toString()).emit("memberJoined", payload);
        io.to(proj.uploader.toString()).emit("memberJoined", payload);
        io.to(pendingMember.user.toString()).emit("memberJoined", payload);
      }
      
      res.json({ message: "Member request approved" });
    } else {
      appendActivity(proj, {
        action: "request_rejected",
        message: `Join request from ${pendingMember.user} was rejected`,
        user: req.user.id,
      });
      await proj.save();
      res.json({ message: "Member request rejected" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== DOWNLOAD FILE ==========================
export const downloadFile = (req, res) => {
  try {
    const filePath = path.join(process.cwd(), "uploads", req.params.filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    res.download(filePath);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ========================== UPDATE PROJECT ==========================
export const updateProject = async (req, res) => {
  try {
    const { title, abstract, techStack, githubUrl, problemStatement, futureEnhancements, projectType, year } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check if user is owner or admin
    const user = await User.findById(req.user.id);
    const isOwner = project.uploader.toString() === req.user.id.toString();
    const isAdmin = user?.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Only project owner or admin can update" });
    }

    // Validate GitHub URL if provided
    if (githubUrl && !githubUrl.match(/^https?:\/\/github\.com\/[\w\-\.]+\/[\w\-\.]+/)) {
      return res.status(400).json({ message: "Invalid GitHub URL format" });
    }

    // Update fields
    if (title) project.title = title;
    if (abstract !== undefined) project.abstract = abstract;
    if (problemStatement !== undefined) project.problemStatement = problemStatement;
    if (futureEnhancements !== undefined) project.futureEnhancements = futureEnhancements;
    if (githubUrl !== undefined) project.githubUrl = githubUrl || undefined;
    if (projectType) project.projectType = projectType;
    if (year) project.year = year;
    
    if (techStack) {
      const techArray = typeof techStack === "string"
        ? techStack.split(",").map((s) => s.trim()).filter(Boolean)
        : techStack;
      project.techStack = techArray;
    }

    // Handle file update
    if (req.file) {
      // Delete old file if exists
      if (project.filename) {
        const oldFilePath = path.join(process.cwd(), "uploads", project.filename);
        if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
      }
      project.filename = req.file.filename;
      project.originalname = req.file.originalname;
    }

    project.updatedAt = new Date();
    appendActivity(project, {
      action: "update",
      message: `${user?.name || "User"} updated the project`,
      user: req.user.id,
    });
    await project.save();

    res.json({ message: "Project updated successfully", project });
  } catch (error) {
    res.status(500).json({ message: "Error updating project", error: error.message });
  }
};

// ========================== DELETE PROJECT ==========================
export const deleteProject = async (req, res) => {
  try {
    const projectId = req.params.projectId || req.params.id;
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check if user is owner or admin
    const user = await User.findById(req.user.id);
    const isOwner = project.uploader.toString() === req.user.id.toString();
    const isAdmin = user?.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Only project owner or admin can delete" });
    }

    // Remove file
    if (project.filename) {
      const filePath = path.join(process.cwd(), "uploads", project.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await project.deleteOne();

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting project", error: error.message });
  }
};
