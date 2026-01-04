import React from "react";

const sizeMap = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-12 h-12",
  lg: "w-20 h-20",
  xl: "w-24 h-24",
};

export default function Logo({ size = "md", className = "" }) {
  const sizeClass = sizeMap[size] || sizeMap.md;

  return (
    <div className={`${sizeClass} ${className} inline-flex items-center justify-center`}>
      <img
        src="/projectlogo.jpg"
        alt="ProjectHub Logo"
        className="w-full h-full object-cover rounded-2xl drop-shadow-lg border border-white/70"
        loading="lazy"
      />
    </div>
  );
}

