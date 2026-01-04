import { motion } from "framer-motion";
import { Lock, Mail, User, Shield, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import api from "../api";
import Logo from "../components/Logo";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginType, setLoginType] = useState("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, user } = response.data;
      
      // Validate admin login
      if (loginType === "admin") {
        if (!user.role || user.role !== "admin") {
          setError("This account is not an admin account. Please use the Student login.");
          setLoading(false);
          return;
        }
      }
      
      // Validate student login (should not be admin)
      if (loginType === "user" && user.role === "admin") {
        setError("Admin accounts must use Admin login. Please switch to Admin login.");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", token);
      if (onLogin) onLogin(user);
      
      // Redirect based on role
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      const errorMsg = err?.response?.data?.message || "Login failed. Please check your credentials.";
      const status = err?.response?.status;
      
      if (status === 401 || errorMsg.includes("not found")) {
        setError("User not found. Please check your email.");
      } else if (errorMsg.includes("Invalid") || errorMsg.includes("password") || errorMsg.includes("credentials")) {
        setError("Incorrect password. Please try again.");
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top,#13233c,#0d1b2a)] px-4 py-12 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg bg-[#1b263b]/95 rounded-[32px] shadow-[0_40px_100px_rgba(0,224,255,0.15)] p-10 border border-[#253453] backdrop-blur"
      >
        <div className="flex items-center gap-4 mb-8 justify-center">
          <Logo size="md" className="shadow-lg" />
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--ph-muted)]">ProjectHub</p>
            <h1 className="text-3xl font-extrabold text-[var(--ph-text)]">Welcome back</h1>
          </div>
        </div>

        <div className="flex gap-2 mb-8 p-1.5 bg-[#111b2b] rounded-2xl border border-[#253453]">
          <button
            type="button"
            onClick={() => {
              setLoginType("user");
              setError("");
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              loginType === "user"
                ? "bg-[#22324a] text-[var(--ph-primary)] shadow-[0_15px_35px_rgba(0,224,255,0.25)]"
                : "text-[var(--ph-muted)]"
            }`}
          >
            <User size={18} />
            Student
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginType("admin");
              setError("");
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              loginType === "admin"
                ? "bg-[#22324a] text-[var(--ph-primary)] shadow-[0_15px_35px_rgba(0,224,255,0.25)]"
                : "text-[var(--ph-muted)]"
            }`}
          >
            <Shield size={18} />
            Admin
          </button>
        </div>

        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-[var(--ph-muted)] text-center mb-6"
        >
          {loginType === "admin"
            ? "Use the recommended admin credentials to enter the control center."
            : "Sign in with your ProjectHub account to continue."}
        </motion.p>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-2xl border border-[#ff6b81]/40 bg-[#351b24] text-[#ff9caf] text-sm"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block mb-2 text-sm font-semibold text-[var(--ph-text)]">
              Email Address
            </label>
            <div className="relative flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#7f91af] absolute left-4" />
              <input
                type="email"
                placeholder="admin@projecthub.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                className="input-field pl-12 placeholder-[#7f91af]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-[var(--ph-text)]">
              Password
            </label>
            <div className="relative flex items-center gap-3">
              <Lock className="w-5 h-5 text-[#7f91af] absolute left-4" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                className="input-field pl-12 pr-12 placeholder-[#9aa9c3]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-[#7f91af] hover:text-[#1A73E8] transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.99 }}
            disabled={loading}
            className="btn w-full justify-center"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Logging in...
              </span>
            ) : (
              "Sign In"
            )}
          </motion.button>
        </form>

        <p className="text-center text-sm text-[var(--ph-muted)] mt-6">
          Need an account?{" "}
          <Link to="/signup" className="text-[var(--ph-primary)] font-semibold hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>

      <div className="absolute -left-10 top-10 w-80 h-80 bg-[#00E0FF]/20 blur-[140px]" />
      <div className="absolute -right-10 bottom-0 w-96 h-96 bg-[#25F4EE]/15 blur-[160px]" />
    </div>
  );
}
