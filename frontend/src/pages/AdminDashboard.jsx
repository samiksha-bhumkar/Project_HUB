import React, { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";
import { notify } from "../utils/notify";

export default function AdminDashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, projectsRes, usersRes] = await Promise.all([
        api.get("/projects/stats"),
        api.get("/projects/list"),
        api.get("/users/list")
      ]);
      setStats(statsRes.data);
      setProjects(projectsRes.data);
      setUsers(usersRes.data || []);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    
    try {
      await api.delete(`/projects/delete/${projectId}`);
      notify.success("Project deleted", "The project has been removed");
      loadData();
    } catch (err) {
      notify.error("Failed to delete project", err?.response?.data?.message || "Please try again");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    
    try {
      await api.delete(`/users/delete/${userId}`);
      notify.success("User removed", "The user has been deleted");
      loadData();
    } catch (err) {
      notify.error("Failed to delete user", err?.response?.data?.message || "Please try again");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#d0ddf0] border-t-[#1A73E8]"></div>
        <p className="mt-4 text-[#5c6f8f]">Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#0A1A2F] mb-2">Admin Dashboard</h1>
          <p className="text-[#5c6f8f]">Manage projects, users, and system settings</p>
        </div>
          <Link to="/dashboard" className="px-5 py-2.5 rounded-xl border-2 border-[#d2e5ff] text-[#1A73E8] font-semibold hover:bg-[#e6f0ff] hover:border-[#b9d6ff] transition-all hover:scale-105">
            User Dashboard
          </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {["overview", "projects", "users"].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 font-medium capitalize transition ${
              activeTab === tab
                ? "text-[#1A73E8] border-b-2 border-[#1A73E8] bg-[#E6F0FF]"
                : "text-[#5c6f8f] hover:text-[#1A73E8] hover:bg-[#edf3ff]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && stats && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card bg-gradient-to-br from-[#1A73E8] to-[#0F4C81] text-white shadow-xl">
              <div className="text-sm opacity-90 mb-1">Total Projects</div>
              <div className="text-4xl font-bold">{stats.totalProjects}</div>
            </div>
            <div className="card bg-gradient-to-br from-[#2D8CF0] to-[#1A73E8] text-white shadow-xl">
              <div className="text-sm opacity-90 mb-1">Total Users</div>
              <div className="text-4xl font-bold">{users.length}</div>
            </div>
            <div className="card bg-gradient-to-br from-[#53B2FF] to-[#2D8CF0] text-white shadow-xl">
              <div className="text-sm opacity-90 mb-1">Project Types</div>
              <div className="text-4xl font-bold">{stats.projectsByType?.length || 0}</div>
            </div>
            <div className="card bg-gradient-to-br from-[#0F4C81] to-[#0A1A2F] text-white">
              <div className="text-sm opacity-90">Top Tech</div>
              <div className="text-2xl font-bold mt-2">
                {stats.topTechStacks?.[0]?._id || "N/A"}
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Projects by Type</h3>
            <div className="space-y-3">
                {stats.projectsByType?.map((item, i) => (
                  <div key={i}>
                  <div className="flex justify-between text-sm mb-1 text-[#5c6f8f]">
                      <span className="capitalize">{item._id || "Other"}</span>
                      <span className="font-medium">{item.count}</span>
                    </div>
                  <div className="w-full bg-[#e3eaf8] rounded-full h-2.5">
                      <div
                      className="bg-gradient-to-r from-[#1A73E8] to-[#00C2FF] h-2.5 rounded-full transition-all shadow-sm"
                        style={{ width: `${(item.count / stats.totalProjects) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Top Tech Stacks</h3>
              <div className="space-y-2">
                {stats.topTechStacks?.slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm font-medium">{item._id}</span>
                    <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded">
                      {item.count} projects
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Projects */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Recent Projects</h3>
            <div className="space-y-2">
              {stats.recentProjects?.map((project, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium">{project.title}</div>
                    <div className="text-xs text-gray-500">
                      by {project.uploader?.name || "Unknown"}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteProject(project._id)}
                    className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Projects Tab */}
      {activeTab === "projects" && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">All Projects</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-4">Title</th>
                  <th className="text-left py-2 px-4">Owner</th>
                  <th className="text-left py-2 px-4">Type</th>
                  <th className="text-left py-2 px-4">Members</th>
                  <th className="text-left py-2 px-4">Created</th>
                  <th className="text-left py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(project => (
                  <tr key={project._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-4 font-medium">{project.title}</td>
                    <td className="py-2 px-4 text-sm text-gray-600">
                      {project.uploader?.name || "Unknown"}
                    </td>
                    <td className="py-2 px-4">
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full capitalize">
                        {project.projectType || "N/A"}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-sm">{project.members?.length || 0}</td>
                    <td className="py-2 px-4 text-sm text-gray-500">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2 px-4">
                      <button
                        onClick={() => handleDeleteProject(project._id)}
                        className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">All Users</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-4">Name</th>
                  <th className="text-left py-2 px-4">Email</th>
                  <th className="text-left py-2 px-4">Department</th>
                  <th className="text-left py-2 px-4">Year</th>
                  <th className="text-left py-2 px-4">Role</th>
                  <th className="text-left py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(userItem => (
                  <tr key={userItem._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-4 font-medium">{userItem.name}</td>
                    <td className="py-2 px-4 text-sm text-gray-600">{userItem.email}</td>
                    <td className="py-2 px-4 text-sm">{userItem.department || "N/A"}</td>
                    <td className="py-2 px-4 text-sm">{userItem.year || "N/A"}</td>
                    <td className="py-2 px-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        userItem.role === "admin" 
                          ? "bg-purple-100 text-purple-700" 
                          : "bg-gray-100 text-gray-700"
                      }`}>
                        {userItem.role || "user"}
                      </span>
                    </td>
                    <td className="py-2 px-4">
                      {userItem._id !== user._id && (
                        <button
                          onClick={() => handleDeleteUser(userItem._id)}
                          className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

