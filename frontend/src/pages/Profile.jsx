import React, { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Shield, Edit2, Save, X, Building, GraduationCap } from "lucide-react";
import api from "../api";
import { notify } from "../utils/notify";

export default function Profile({ user }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    department: user?.department || "",
    year: user?.year || "",
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      // Update profile API call would go here
      await api.put("/users/profile", form);
      notify.success("Profile Updated", "Your profile has been updated successfully");
      setIsEditing(false);
    } catch (err) {
      notify.error("Update Failed", err?.response?.data?.message || "Could not update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="card text-center py-12">
          <p className="text-gray-600">Please login to view your profile.</p>
        </div>
      </div>
    );
  }

  const infoCards = [
    {
      label: "Role Access",
      value: user.role === "admin" ? "Administrator" : "Member",
      icon: <Shield className="w-5 h-5 text-[#00C2FF]" />,
    },
    {
      label: "Department",
      value: user.department || "Not set",
      icon: <Building className="w-5 h-5 text-[#00C2FF]" />,
    },
    {
      label: "Academic Year",
      value: user.year || "Not set",
      icon: <GraduationCap className="w-5 h-5 text-[#00C2FF]" />,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header Card */}
        <div className="card bg-gradient-to-br from-[#1A73E8] to-[#0F4C81] text-white overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-24 h-24 rounded-3xl bg-white/15 backdrop-blur-md flex items-center justify-center text-4xl font-bold border border-white/30 shadow-2xl"
              >
                {user.name?.charAt(0).toUpperCase() || "U"}
              </motion.div>
              <div>
                <h1 className="text-3xl font-bold mb-1">{user.name}</h1>
                <p className="text-white/80">{user.email}</p>
              </div>
            </div>
            <button
              onClick={() => isEditing ? setIsEditing(false) : setIsEditing(true)}
              className="p-3 rounded-xl bg-white/20 backdrop-blur-md hover:bg-white/40 transition-all hover:scale-105"
            >
              {isEditing ? <X className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Quick Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {infoCards.map((card, idx) => (
            <div key={idx} className="card flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E6F0FF] flex items-center justify-center">
                {card.icon}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-[#7c8dae]">{card.label}</p>
                <p className="text-lg font-semibold text-[#0A1A2F]">{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Profile Details Card */}
        <div className="card">
          <h2 className="text-xl font-bold text-[#0A1A2F] mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-[#1A73E8]" />
            Profile Information
          </h2>

          <div className="space-y-5">
            {/* Name */}
            <div>
              <label className="block mb-2 text-sm font-semibold text-[#0F4C81] flex items-center gap-2">
                <User className="w-4 h-4 text-[#7f91af]" />
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all"
                />
              ) : (
                <div className="px-4 py-3 bg-[#f4f7fb] rounded-2xl text-[#0A1A2F] border border-[#e7ecf7]">{user.name}</div>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block mb-2 text-sm font-semibold text-[#0F4C81] flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#7f91af]" />
                Email Address
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all"
                />
              ) : (
                <div className="px-4 py-3 bg-[#f4f7fb] rounded-2xl text-[#0A1A2F] border border-[#e7ecf7]">{user.email}</div>
              )}
            </div>

            {/* Role */}
            <div>
              <label className="block mb-2 text-sm font-semibold text-[#0F4C81] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#7f91af]" />
                Role
              </label>
              <div className="px-4 py-3 bg-[#f4f7fb] rounded-2xl border border-[#e7ecf7]">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  user.role === "admin" 
                    ? "bg-[#ebe5ff] text-[#6c4dd6]" 
                    : "bg-[#e0f2ff] text-[#0F4C81]"
                }`}>
                  {user.role || "student"}
                </span>
              </div>
            </div>

            {/* Department & Year */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-semibold text-[#0F4C81] flex items-center gap-2">
                  <Building className="w-4 h-4 text-[#7f91af]" />
                  Department
                </label>
                {isEditing ? (
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all"
                  >
                    <option>CS</option>
                    <option>ECE</option>
                    <option>IT</option>
                  </select>
                ) : (
                  <div className="px-4 py-3 bg-[#f4f7fb] rounded-2xl text-[#0A1A2F] border border-[#e7ecf7]">{user.department || "Not set"}</div>
                )}
              </div>
              <div>
                <label className="block mb-2 text-sm font-semibold text-[#0F4C81] flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#7f91af]" />
                  Year
                </label>
                {isEditing ? (
                  <select
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all"
                  >
                    <option>FY</option>
                    <option>SY</option>
                    <option>TY</option>
                    <option>BE</option>
                  </select>
                ) : (
                  <div className="px-4 py-3 bg-[#f4f7fb] rounded-2xl text-[#0A1A2F] border border-[#e7ecf7]">{user.year || "Not set"}</div>
                )}
              </div>
            </div>

            {/* Save Button */}
            {isEditing && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleSave}
                disabled={loading}
                className="w-full btn flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {loading ? "Saving..." : "Save Changes"}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
