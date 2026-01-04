import React, { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";
import { notify } from "../utils/notify";

export default function RegisterProject({ user }){
  const [projects, setProjects] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState({});
  const [activeTab, setActiveTab] = useState("browse"); // "browse" or "my-projects"

  useEffect(() => {
    loadProjects();
    if (user) {
      loadMyProjects();
    }
  }, [user]);

  const loadProjects = async () => {
    try {
      const response = await api.get("/projects/list");
      setProjects(response.data);
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadMyProjects = async () => {
    try {
      const response = await api.get("/projects/list");
      const myProjectsList = response.data.filter(p => 
        p.uploader?._id === user._id || 
        p.uploader === user._id ||
        p.members?.some(m => (m.user?._id === user._id || m.user === user._id))
      );
      setMyProjects(myProjectsList);
    } catch (err) {
      console.error("Failed to load my projects:", err);
    }
  };

  const join = async (id, role = "developer") => {
    if (!user) {
      notify.info("Login required", "Please login to register for projects");
      return;
    }

    setRegistering({ ...registering, [id]: true });
    try {
      const response = await api.post("/projects/register", { projectId: id, role });
      if (response.data.requiresApproval) {
        notify.info("Request sent", "Waiting for project owner approval");
      } else {
        notify.success("Joined project", "You are now part of the team");
      }
      loadProjects();
      loadMyProjects();
    } catch (err) {
      notify.error("Request failed", err?.response?.data?.message || "Unable to send request");
    } finally {
      setRegistering({ ...registering, [id]: false });
    }
  };

  const handleMemberRequest = async (projectId, userId, action) => {
    try {
      await api.post("/projects/handle-member-request", { projectId, userId, action });
      notify.success(
        "Request updated",
        action === "approve" ? "Member added to the project" : "Request rejected"
      );
      loadProjects();
      loadMyProjects();
    } catch (err) {
      notify.error("Unable to update request", err?.response?.data?.message || "Please try again");
    }
  };

  const isMember = (project) => {
    const list = project.teamMembers || project.members;
    if (!user || !list) return false;
    return list.some(m => 
      (m.user?._id === user._id || m.user === user._id)
    );
  };

  const isOwner = (project) => {
    if (!user) return false;
    return project.uploader?._id === user._id || project.uploader === user._id;
  };

  const hasPendingRequest = (project) => {
    if (!user || !project.pendingMembers) return false;
    return project.pendingMembers.some(m => 
      (m.user?._id === user._id || m.user === user._id)
    );
  };

  const getUserRole = (project) => {
    const list = project.teamMembers || project.members;
    if (!user || !list) return null;
    const member = list.find(m => 
      (m.user?._id === user._id || m.user === user._id)
    );
    return member?.role;
  };

  const getRoleBadge = (role) => {
    const badges = {
      leader: { text: "👑 Leader", color: "bg-yellow-100 text-yellow-800" },
      developer: { text: "💻 Developer", color: "bg-blue-100 text-blue-800" },
      mentor: { text: "🎓 Mentor", color: "bg-purple-100 text-purple-800" }
    };
    const badge = badges[role] || badges.developer;
    return (
      <span className={`text-xs px-2 py-1 rounded-full ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <p className="mt-2 text-gray-600">Loading projects...</p>
      </div>
    );
  }

  const projectsToShow = activeTab === "browse" ? projects : myProjects;
  const pendingProjects = myProjects.filter(p => 
    isOwner(p) && p.pendingMembers && p.pendingMembers.length > 0
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Projects</h2>
          <p className="text-gray-600">Join projects and collaborate with other developers</p>
        </div>
        <Link to="/dashboard" className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition">
          Back to Dashboard
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("browse")}
          className={`px-4 py-2 font-medium transition ${
            activeTab === "browse"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          Browse Projects
        </button>
        <button
          onClick={() => setActiveTab("my-projects")}
          className={`px-4 py-2 font-medium transition relative ${
            activeTab === "my-projects"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          My Projects
          {pendingProjects.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
              {pendingProjects.reduce((sum, p) => sum + (p.pendingMembers?.length || 0), 0)}
            </span>
          )}
        </button>
      </div>

      {/* Pending Requests Section (for project owners) */}
      {activeTab === "my-projects" && pendingProjects.length > 0 && (
        <div className="mb-6 card bg-yellow-50 border border-yellow-200">
          <h3 className="font-semibold text-gray-800 mb-3">Pending Member Requests</h3>
          <div className="space-y-3">
            {pendingProjects.map(project => (
              <div key={project._id} className="bg-white p-3 rounded-lg">
                <div className="font-medium text-gray-800 mb-2">{project.title}</div>
                {project.pendingMembers?.map((pending, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded mb-2">
                    <div>
                      <span className="text-sm font-medium">
                        {pending.user?.name || "Unknown User"}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({pending.role})
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleMemberRequest(project._id, pending.user?._id || pending.user, "approve")}
                        className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleMemberRequest(project._id, pending.user?._id || pending.user, "reject")}
                        className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {projectsToShow.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600">
            {activeTab === "browse" 
              ? "No projects available. Be the first to create one!"
              : "You haven't created or joined any projects yet."}
          </p>
          {activeTab === "browse" && (
            <Link to="/upload" className="btn mt-4 inline-block">
              Upload Project
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectsToShow.map(p => {
            const teamMembers = p.teamMembers || p.members || [];
            const member = isMember(p);
            const owner = isOwner(p);
            const pending = hasPendingRequest(p);
            const userRole = getUserRole(p);
            
            return (
              <div key={p._id} className="card hover:shadow-xl transition-all duration-300">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-gray-800">{p.title}</h3>
                  {p.projectType && (
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full capitalize">
                      {p.projectType}
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {p.abstract?.slice(0, 120) || "No description available"}
                </p>

                {p.problemStatement && (
                  <div className="mb-3 p-2 bg-gray-50 rounded text-xs text-gray-600">
                    <strong>Problem:</strong> {p.problemStatement.slice(0, 80)}...
                  </div>
                )}

                <div className="mb-3 flex gap-2 flex-wrap">
                  {(p.techStack || []).slice(0, 3).map((t, i) => (
                    <span key={i} className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full">
                      {t}
                    </span>
                  ))}
                  {(p.techStack || []).length > 3 && (
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                      +{(p.techStack || []).length - 3}
                    </span>
                  )}
                </div>

                {p.members && p.members.length > 0 && (
                  <div className="mb-3 pb-3 border-b border-gray-200">
                    <div className="text-xs text-gray-500 mb-2">
                      {p.members.length} {p.members.length === 1 ? "Member" : "Members"}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <div className="text-xs text-gray-500">
                    {teamMembers.length} participant{teamMembers.length === 1 ? "" : "s"}
                  </div>
                  {member ? (
                    <div className="space-y-2">
                      <div className="text-sm text-green-600 font-medium">
                        ✓ You are registered
                      </div>
                      {userRole && (
                        <div className="text-xs">
                          Your role: {getRoleBadge(userRole)}
                        </div>
                      )}
                      <Link
                        to={`/chat/${p._id}`}
                        className="block text-center text-sm px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        Open Chat
                      </Link>
                    </div>
                  ) : pending ? (
                    <button
                      disabled
                      className="w-full text-sm px-3 py-2 rounded-lg bg-yellow-100 text-yellow-700 border border-yellow-200 cursor-not-allowed"
                    >
                      Requested
                    </button>
                  ) : owner ? (
                    <div className="space-y-2">
                      <div className="text-sm text-green-600 font-medium text-center">
                        👑 You are the owner
                      </div>
                      <Link
                        to={`/update/${p._id}`}
                        className="block text-center text-sm px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        Manage Project
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        className="w-full text-sm border-2 border-gray-200 p-2 rounded-lg focus:border-blue-500 focus:outline-none"
                        defaultValue="developer"
                        id={`role-${p._id}`}
                      >
                        <option value="developer">Developer</option>
                        <option value="mentor">Mentor</option>
                      </select>
                      <button
                        onClick={() => {
                          const roleSelect = document.getElementById(`role-${p._id}`);
                          join(p._id, roleSelect.value);
                        }}
                        disabled={registering[p._id]}
                        className="btn w-full text-sm disabled:opacity-50"
                      >
                        {registering[p._id] ? "Requesting..." : "Request to Join"}
                      </button>
                    </div>
                  )}
                  
                  {p.filename && (
                    <a
                      href={`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/projects/download/${p.filename}`}
                      className="text-center text-sm px-3 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                      📥 Download Files
                    </a>
                  )}
                  
                  {p.githubUrl && (
                    <a
                      href={p.githubUrl.startsWith('http') ? p.githubUrl : `https://${p.githubUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-center text-sm px-3 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                      🔗 View on GitHub
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
