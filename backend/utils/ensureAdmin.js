import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const ensureAdminUser = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@projecthub.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123";
    const adminName = process.env.ADMIN_NAME || "ProjectHub Admin";

    if (!adminEmail || !adminPassword) {
      console.warn("⚠️  ADMIN credentials are not fully configured.");
      return;
    }

    let adminUser = await User.findOne({ email: adminEmail });

    if (!adminUser) {
      const hashed = await bcrypt.hash(adminPassword, 12);
      adminUser = await User.create({
        name: adminName,
        email: adminEmail,
        password: hashed,
        role: "admin",
      });
      console.log(`👑 Admin user created (${adminEmail})`);
      return;
    }

    if (adminUser.role !== "admin") {
      adminUser.role = "admin";
      await adminUser.save();
      console.log(`👑 Updated existing user (${adminEmail}) to admin role`);
    }
  } catch (error) {
    console.error("Failed to ensure admin user:", error.message);
  }
};

