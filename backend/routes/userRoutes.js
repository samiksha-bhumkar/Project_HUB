import express from "express";
import { verifyToken } from "../middleware/auth.js";
import { admin } from "../middleware/auth.js";
import { listUsers, deleteUser } from "../controllers/userController.js";

const router = express.Router();

router.get("/list", verifyToken, admin, listUsers);
router.delete("/delete/:id", verifyToken, admin, deleteUser);

router.get("/", (req, res) => {
  res.json({ message: "User module working" });
});

export default router;
