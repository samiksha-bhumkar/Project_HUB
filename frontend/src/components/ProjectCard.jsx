import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { notify } from "../utils/notify";

export default function ProjectCard({ p, user, onUpdate }){
  const teamMembers = p.teamMembers || p.members || [];
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMember, setIsMember] = useState(false);

  React.useEffect(() => {
    if (user && teamMembers) {
      const member = teamMembers.find(m => m.user?._id === user._id || m.user === user._id);
      setIsMember(!!member);
    }
  }, [user, teamMembers]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    try {
      const response = await api.delete(`/projects/delete/${p._id}`);
      if (response.data.message) {
        notify.success("Project deleted", response.data.message);
      } else {
        notify.success("Project deleted", "The project has been removed");
      }
      if (onUpdate) onUpdate();
      // Reload page to refresh project list
      window.location.reload();
    } catch (err) {
      const errorMsg = err?.response?.data?.message || "Failed to delete project";
      notify.error("Delete failed", errorMsg);
      console.error("Delete error:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      leader: { text: "👑 Leader", color: "bg-[#fff3d8] text-[#ad7a00]" },
      developer: { text: "💻 Developer", color: "bg-[#E6F0FF] text-[#0F4C81]" },
      mentor: { text: "🎓 Mentor", color: "bg-[#f2e9ff] text-[#6c4dd6]" }
    };
    const badge = badges[role] || badges.developer;
    return (
      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  const userRole = user && teamMembers?.find(m => 
    (m.user?._id === user._id || m.user === user._id)
  )?.role;

  const isOwner = user && (p.uploader?._id === user._id || p.uploader === user._id);

  return (
    <div className="card hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-lg text-[#0A1A2F] mb-1">{p.title}</h3>
          <div className="flex items-center gap-2 text-xs text-[#7c8dae]">
            <span>{new Date(p.createdAt).toLocaleDateString()}</span>
            {p.projectType && (
              <>
                <span>•</span>
                <span className="capitalize">{p.projectType}</span>
              </>
            )}
            {p.year && (
              <>
                <span>•</span>
                <span>{p.year}</span>
              </>
            )}
          </div>
        </div>
        {isOwner && (
          <span className="text-xs px-2.5 py-1 bg-[#e6f7f1] text-[#0f8a60] rounded-full font-semibold">
            Owner
          </span>
        )}
      </div>

      {/* Abstract */}
      <p className="text-sm text-[#5c6f8f] mb-3 line-clamp-2">{p.abstract || "No description available"}</p>

      {/* Problem Statement Preview */}
      {p.problemStatement && (
        <div className="mb-3 p-2 bg-[#f4f7fb] rounded-2xl text-xs text-[#5c6f8f] border border-[#e6ecfb]">
          <strong>Problem:</strong> {p.problemStatement.slice(0, 80)}...
        </div>
      )}

      {/* Tech Stack */}
      <div className="mb-3 flex gap-2 flex-wrap">
        {(p.techStack || []).slice(0, 4).map((t, i) => (
          <span key={i} className="text-xs px-2.5 py-1 bg-[#E6F0FF] text-[#0F4C81] rounded-full font-semibold">
            {t}
          </span>
        ))}
        {(p.techStack || []).length > 4 && (
          <span className="text-xs px-2.5 py-1 bg-[#eef2fb] text-[#5c6f8f] rounded-full">
            +{(p.techStack || []).length - 4} more
          </span>
        )}
      </div>

      {/* Members Section */}
      {teamMembers && teamMembers.length > 0 && (
        <div className="mb-3 pb-3 border-b border-[#edf0f7]">
          <div className="text-xs text-[#7c8dae] mb-2">
            {teamMembers.length} {teamMembers.length === 1 ? "Member" : "Members"}
          </div>
          <div className="flex flex-wrap gap-2">
            {teamMembers.slice(0, 3).map((member, i) => (
              <div key={i} className="flex items-center gap-1">
                {getRoleBadge(member.role)}
                <span className="text-xs text-[#0A1A2F] font-medium">
                  {member.user?.name || "Unknown"}
                </span>
              </div>
            ))}
            {teamMembers.length > 3 && (
              <span className="text-xs text-[#7c8dae]">+{teamMembers.length - 3} more</span>
            )}
          </div>
          {userRole && (
            <div className="mt-2">
              Your role: {getRoleBadge(userRole)}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Link 
            to={`/chat/${p._id}`} 
            className="text-sm text-[#1A73E8] hover:text-[#0F4C81] font-semibold transition hover:underline"
          >
            💬 Chat
          </Link>
          {p.githubUrl && (
            <a 
              href={p.githubUrl.startsWith('http') ? p.githubUrl : `https://${p.githubUrl}`} 
              target="_blank" 
              rel="noreferrer" 
              className="text-sm text-[#1A73E8] hover:text-[#0F4C81] hover:underline font-semibold transition"
              onClick={(e) => {
                if (!p.githubUrl) {
                  e.preventDefault();
                  notify.info("No link", "GitHub link not available");
                }
              }}
            >
              🔗 GitHub
            </a>
          )}
        </div>
        <div className="flex gap-2">
          {isOwner && (
            <>
              <Link
                to={`/update/${p._id}`}
                className="text-xs px-3 py-1.5 bg-[#E6F0FF] text-[#1A73E8] rounded-xl hover:bg-[#d2e5ff] transition hover:scale-105 font-semibold"
              >
                Edit
              </Link>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="text-xs px-2.5 py-1 bg-[#ffe7e7] text-[#d64545] rounded hover:bg-[#ffd9d9] transition disabled:opacity-50"
              >
                {isDeleting ? "..." : "Delete"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Future Enhancements Badge */}
      {p.futureEnhancements && (
        <div className="mt-3 pt-3 border-t border-[#edf0f7]">
          <div className="text-xs text-[#7c8dae]">
            <strong>Future:</strong> {p.futureEnhancements.slice(0, 60)}...
          </div>
        </div>
      )}
    </div>
  );
}
