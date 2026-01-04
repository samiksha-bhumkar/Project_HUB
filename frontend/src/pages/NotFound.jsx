import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
      <div className="text-6xl font-bold text-slate-200">404</div>
      <p className="mt-4 text-lg text-slate-500">The page you are looking for could not be found.</p>
      <Link to="/dashboard" className="mt-6 px-6 py-2 rounded-full border border-slate-300 text-sm hover:bg-slate-50">
        Back to Dashboard
      </Link>
    </div>
  );
}

