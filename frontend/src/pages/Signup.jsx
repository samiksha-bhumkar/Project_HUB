import React, { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";
import { notify } from "../utils/notify";
import { motion } from "framer-motion";
import { User, Mail, Lock, Building, GraduationCap, Eye, EyeOff } from "lucide-react";
import Logo from "../components/Logo";

export default function Signup(){
  const [form, setForm] = useState({ name:"", email:"", password:"", department:"CS", year:"FY" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      notify.error("Validation Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/register", form);
      notify.success("Account Created", "Please login to continue");
      navigate("/login");
    } catch (err) {
      const errorMsg = err?.response?.data?.message || "Please try again";
      if (errorMsg.includes("already")) {
        notify.error("Email Already Registered", "This email is already in use");
      } else {
        notify.error("Signup Failed", errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top,#14233a,#0d1b2a)] px-4 py-12 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg bg-[#1b263b]/95 rounded-[32px] shadow-[0_40px_100px_rgba(0,224,255,0.15)] p-10 border border-[#253453] backdrop-blur"
      >
        <div className="flex items-center gap-4 mb-8 justify-center">
          <Logo size="md" className="shadow-lg" />
          <div className="text-left">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--ph-muted)]">ProjectHub</p>
            <h2 className="text-3xl font-extrabold text-[var(--ph-text)]">Create Account</h2>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-5">
          {/* Name */}
          <div>
            <label className="block mb-2 text-sm font-semibold text-[var(--ph-text)]">
              Full Name
            </label>
            <div className="relative flex items-center gap-3 border-2 border-[#253453] rounded-2xl px-4 py-3 bg-[#111b2b] focus-within:border-[var(--ph-primary)] transition-all duration-200 shadow-sm">
              <User className="w-5 h-5 text-[#7f91af] flex-shrink-0" />
              <input
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                className="w-full bg-transparent outline-none text-[var(--ph-text)] placeholder-[#7f91af]"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block mb-2 text-sm font-semibold text-[var(--ph-text)]">
              Email Address
            </label>
            <div className="relative flex items-center gap-3 border-2 border-[#253453] rounded-2xl px-4 py-3 bg-[#111b2b] focus-within:border-[var(--ph-primary)] transition-all duration-200 shadow-sm">
              <Mail className="w-5 h-5 text-[#7f91af] flex-shrink-0" />
              <input
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                className="w-full bg-transparent outline-none text-[var(--ph-text)] placeholder-[#7f91af]"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block mb-2 text-sm font-semibold text-[var(--ph-text)]">
              Password
            </label>
            <div className="relative flex items-center gap-3 border-2 border-[#253453] rounded-2xl px-4 py-3 bg-[#111b2b] focus-within:border-[var(--ph-primary)] transition-all duration-200 shadow-sm">
              <Lock className="w-5 h-5 text-[#7f91af] flex-shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[#7f91af] hover:text-[#1A73E8] transition-colors flex-shrink-0"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Department & Year */}
          <div className="grid grid-cols-2 gap-4">
            <div>
            <label className="block mb-2 text-sm font-semibold text-[var(--ph-text)]">
                Department
              </label>
              <div className="relative flex items-center gap-3 border-2 border-[#253453] rounded-2xl px-4 py-3 bg-[#111b2b] focus-within:border-[var(--ph-primary)] transition-all duration-200 shadow-sm">
                <Building className="w-5 h-5 text-[#7f91af] flex-shrink-0" />
                <select
                  value={form.department}
                  onChange={e => setForm({...form, department: e.target.value})}
                  className="w-full bg-transparent outline-none text-[var(--ph-text)]"
                >
                  <option>CS</option>
                  <option>ECE</option>
                  <option>IT</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block mb-2 text-sm font-semibold text-[var(--ph-text)]">
                Year
              </label>
              <div className="relative flex items-center gap-3 border-2 border-[#253453] rounded-2xl px-4 py-3 bg-[#111b2b] focus-within:border-[var(--ph-primary)] transition-all duration-200 shadow-sm">
                <GraduationCap className="w-5 h-5 text-[#7f91af] flex-shrink-0" />
                <select
                  value={form.year}
                  onChange={e => setForm({...form, year: e.target.value})}
                  className="w-full bg-transparent outline-none text-[var(--ph-text)]"
                >
                  <option>FY</option>
                  <option>SY</option>
                  <option>TY</option>
                  <option>BE</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="btn w-full justify-center"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Creating Account...
              </span>
            ) : (
              "Create Account"
            )}
          </motion.button>
        </form>

        {/* Footer */}
        <p className="text-center text-sm text-[var(--ph-muted)] mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-[var(--ph-primary)] font-semibold hover:underline transition">
            Sign In
          </Link>
        </p>
      </motion.div>
      <div className="absolute -left-16 top-6 w-96 h-96 bg-[#00E0FF]/18 blur-[150px]" />
      <div className="absolute -right-10 bottom-0 w-[26rem] h-[26rem] bg-[#25F4EE]/12 blur-[180px]" />
    </div>
  );
}
