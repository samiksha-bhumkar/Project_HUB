import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-[#dbe5f7] mt-12">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <Logo size="sm" className="shadow-md" />
              <div>
                <div className="font-bold text-lg text-[#0A1A2F]">ProjectHub</div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#7c8dae]">Innovate • Build • Launch</p>
              </div>
            </div>
            <p className="text-sm text-[#5a6c86] leading-relaxed">
              Collaborate, innovate, and bring your ideas to life with a modern platform for building meaningful projects.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[#0A1A2F] mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-[#5c6f8f]">
              <li>
                <Link to="/dashboard" className="hover:text-[var(--ph-primary)] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/my-projects" className="hover:text-[var(--ph-primary)] transition-colors">
                  My Projects
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[var(--ph-primary)] transition-colors">
                  Profile
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-[#0A1A2F] mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-[#5c6f8f]">
              <li>
                <a href="#" className="hover:text-[var(--ph-primary)] transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[var(--ph-primary)] transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[var(--ph-primary)] transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-[#dbe5f7] text-center text-sm text-[#7c8dae]">
          © {new Date().getFullYear()} ProjectHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

