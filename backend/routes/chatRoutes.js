import express from "express";
import { listMessages, deleteMessage } from "../controllers/chatController.js";
import { verifyToken } from "../middleware/auth.js";
const router = express.Router();
router.get("/messages/:projectId", listMessages);
router.delete("/messages/:messageId", verifyToken, deleteMessage);
export default router;
