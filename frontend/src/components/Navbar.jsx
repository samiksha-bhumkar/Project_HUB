import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, LogOut, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "./Logo";

const navLinks = [
  { label: "Dashboard", to: "/dashboard", icon: "📊" },
  { label: "My Projects", to: "/my-projects", icon: "📁" },
  { label: "Requests", to: "/requests", icon: "🔔" },
  { label: "Messages", to: "/messages", icon: "💬" },
  { label: "Profile", to: "/profile", icon: "👤" },
];

export default function Navbar({ user, onLogout, notifications = [] }) {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const unread = notifications.filter(n => !n.read).length;
    setUnreadCount(unread);
  }, [notifications]);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-[rgba(13,27,42,0.95)] border-b border-[#253453] shadow-[0_25px_50px_rgba(0,224,255,0.08)]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group glow-hover">
          <motion.div whileHover={{ scale: 1.05, rotate: -2 }}>
            <Logo size="md" />
          </motion.div>
          <div className="leading-tight">
            <div className="font-extrabold text-[1.2rem] text-[var(--ph-text)] tracking-tight">ProjectHub</div>
            <div className="text-xs text-[var(--ph-muted)] uppercase tracking-[0.25em]">Innovate • Build • Launch</div>
          </div>
        </Link>

        {!user ? (
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary">
              Login
            </Link>
            <Link to="/signup" className="btn">
              Sign up
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-2">
              {navLinks.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`nav-pill ${isActive ? "active" : ""}`}
                  >
                    <span className="mr-2">{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
              
              {/* Notifications */}
              <div className="relative ml-2">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-2xl text-[var(--ph-muted)] hover:text-[var(--ph-primary)] hover:bg-[rgba(0,224,255,0.15)] transition-all hover:scale-110"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-[#ff4974] text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg"
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </motion.span>
                  )}
                </button>
                
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-3 w-80 glass-effect rounded-3xl p-4 space-y-3 max-h-96 overflow-y-auto"
                    >
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#253453]">
                        <h3 className="font-bold text-[var(--ph-text)]">Notifications</h3>
                        {unreadCount > 0 && (
                          <span className="badge-soft">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <p className="text-sm text-[var(--ph-muted)] text-center py-4">No notifications yet</p>
                      ) : (
                        notifications.slice(-10).reverse().map((notif) => (
                          <motion.div
                            key={notif.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`p-3 rounded-2xl border ${notif.read ? "border-transparent bg-[#162033]" : "border-[rgba(0,224,255,0.25)] bg-[#112037]"}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm font-bold ${
                                notif.type === "success" ? "bg-emerald-100 text-emerald-600" :
                                notif.type === "error" ? "bg-rose-100 text-rose-600" :
                                notif.type === "warning" ? "bg-amber-100 text-amber-600" :
                                "bg-[#18314d] text-[var(--ph-primary)]"
                              }`}>
                                {notif.type === "success" ? "✓" : notif.type === "error" ? "✕" : notif.type === "warning" ? "⚠" : "ℹ"}
                              </div>
                              <div className="flex-1">
                                <div className="font-semibold text-sm text-[var(--ph-text)] mb-1">{notif.title}</div>
                                <div className="text-xs text-[var(--ph-muted)] mb-1">{notif.message}</div>
                                {notif.timestamp && (
                                  <div className="text-xs text-[#7f91af]">
                                    {new Date(notif.timestamp).toLocaleString()}
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Logout */}
              <button
                onClick={onLogout}
                className="ml-3 inline-flex items-center gap-2 px-4 py-2 rounded-2xl border border-[#ff7590] text-sm font-semibold text-[#ffc2cf] hover:bg-[#331920] transition-all hover:scale-105"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 rounded-xl text-[#0A1A2F] hover:bg-[#dfe9fb] hover:text-[var(--ph-primary)] transition-all"
            >
              {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </>
        )}
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {showMobileMenu && user && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-[#dbe5f7] bg-white/95 backdrop-blur-xl"
          >
            <div className="px-6 py-5 space-y-2">
              {navLinks.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setShowMobileMenu(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-[#E6F0FF] text-[#1A73E8]"
                        : "text-[#5c6f8f] hover:bg-[#edf3ff] hover:text-[#1A73E8]"
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[#ff1f4b] hover:bg-[#ffe6eb] transition-all"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
