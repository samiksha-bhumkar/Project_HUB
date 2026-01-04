import express from "express";
import multer from "multer";
import { verifyToken } from "../middleware/auth.js";
import {
  uploadProject,
  listProjects,
  getProject,
  registerProject,
  downloadFile,
  deleteProject,
  updateProject,
  getProjectStats,
  suggestTechStack,
  generateSummary,
  handleMemberRequest
} from "../controllers/projectController.js";

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "_" + file.originalname.replace(/\s/g, "_")),
});

const upload = multer({ storage });

// Routes
router.post("/upload", verifyToken, upload.single("file"), uploadProject);
router.get("/list", listProjects);
router.get("/stats", getProjectStats);
router.get("/suggest-tech", suggestTechStack);
router.post("/generate-summary", generateSummary);
router.get("/:id", getProject);
router.post("/register", verifyToken, registerProject);
router.post("/handle-member-request", verifyToken, handleMemberRequest);
router.put("/update/:id", verifyToken, upload.single("file"), updateProject);
router.get("/download/:filename", downloadFile);
router.delete("/delete/:projectId", verifyToken, deleteProject);

export default router;
