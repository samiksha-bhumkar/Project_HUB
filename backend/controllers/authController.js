import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { name, email, password, department, year } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Missing fields" });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already used" });
    const hash = await bcrypt.hash(password, 10);
    const u = new User({ name, email, password: hash, department, year });
    await u.save();
    res.json({ message: "Registered" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email||!password) return res.status(400).json({ message: "Missing fields" });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "User not found" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });
    
    // Ensure role is properly set
    const userRole = user.role || "user";
    
    const token = jwt.sign({ 
      id: user._id.toString(), 
      email: user.email, 
      name: user.name, 
      role: userRole 
    }, process.env.JWT_SECRET, { expiresIn: "1d" });
    
    res.json({ 
      token, 
      user: { 
        _id: user._id.toString(), 
        name: user.name, 
        email: user.email, 
        role: userRole 
      } 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: { ...user.toObject(), role: user.role || "user" } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
