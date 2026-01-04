import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api";
import ProjectCard from "../components/ProjectCard";
import { Link } from "react-router-dom";

export default function Dashboard({ user }){
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    techStack: "",
    projectType: "",
    year: "",
    sortBy: "createdAt"
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.techStack) params.append("techStack", filters.techStack);
      if (filters.projectType) params.append("projectType", filters.projectType);
      if (filters.year) params.append("year", filters.year);
      if (filters.sortBy) params.append("sortBy", filters.sortBy);

      const [projectsRes, statsRes] = await Promise.all([
        api.get(`/projects/list?${params.toString()}`),
        api.get("/projects/stats")
      ]);
      
      setProjects(projectsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getUniqueTechStacks = () => {
    const allTech = projects.flatMap(p => p.techStack || []);
    return [...new Set(allTech)].sort();
  };

  const getUniqueYears = () => {
    const years = projects.map(p => p.year).filter(Boolean);
    return [...new Set(years)].sort().reverse();
  };

  const recentActivity = projects
    .flatMap((project) =>
      (project.activityLog || []).map((log) => ({
        ...log,
        projectTitle: project.title,
      }))
    )
    .sort((a, b) => new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt))
    .slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#0A1A2F] mb-2">Project Dashboard</h1>
          <p className="text-[#5c6f8f]">Discover and collaborate on innovative projects</p>
        </div>
        <div className="flex gap-3">
          <Link to="/upload" className="btn">
            + Upload Project
          </Link>
          <Link to="/register" className="btn-secondary">
            Register Project
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="card bg-gradient-to-br from-[#1A73E8] to-[#0F4C81] text-white shadow-xl"
          >
            <div className="text-sm opacity-90 mb-1">Total Projects</div>
            <div className="text-4xl font-bold">{stats.totalProjects}</div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="card bg-gradient-to-br from-[#2D8CF0] to-[#1A73E8] text-white shadow-xl"
          >
            <div className="text-sm opacity-90 mb-1">Project Types</div>
            <div className="text-4xl font-bold">{stats.projectsByType?.length || 0}</div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="card bg-gradient-to-br from-[#53B2FF] to-[#2D8CF0] text-white shadow-xl"
          >
            <div className="text-sm opacity-90 mb-1">Active Years</div>
            <div className="text-4xl font-bold">{stats.projectsByYear?.length || 0}</div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="card bg-gradient-to-br from-[#0F4C81] to-[#0A1A2F] text-white shadow-xl"
          >
            <div className="text-sm opacity-90 mb-1">Top Tech</div>
            <div className="text-2xl font-bold">
              {stats.topTechStacks?.[0]?._id || "N/A"}
            </div>
          </motion.div>
        </div>
      )}

      {/* Charts Section */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Projects by Type Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 text-[#0A1A2F]">Projects by Type</h3>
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

          {/* Top Tech Stacks */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 text-[#0A1A2F]">Top Tech Stacks</h3>
            <div className="space-y-2">
              {stats.topTechStacks?.slice(0, 5).map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-[#f4f7fb] rounded-2xl border border-[#e3eaf8]">
                  <span className="text-sm font-semibold text-[#0F4C81]">{item._id}</span>
                  <span className="text-sm text-[#5c6f8f] bg-white px-2.5 py-1 rounded-lg border border-[#e4edff]">
                    {item.count} projects
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Filters */}
      <div className="card mb-6 bg-gradient-to-br from-white to-[#eaf1ff]">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-[#0A1A2F] flex items-center gap-2">
            <span>🔍</span>
            Search & Filter Projects
          </h3>
          {(filters.search || filters.techStack || filters.projectType || filters.year) && (
            <button
              onClick={() => setFilters({ search: "", techStack: "", projectType: "", year: "", sortBy: "createdAt" })}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#1A73E8] bg-[#E6F0FF] hover:bg-[#d5e6ff] transition-all hover:scale-105"
            >
              Reset Filters
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block mb-2 text-sm font-semibold text-[#0F4C81]">Search</label>
            <input
              type="text"
              placeholder="Search by title, description..."
              className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all shadow-sm hover:shadow-md bg-white"
              value={filters.search}
              onChange={e => setFilters({...filters, search: e.target.value})}
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-[#0F4C81]">Project Type</label>
            <select
              className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all shadow-sm hover:shadow-md bg-white"
              value={filters.projectType}
              onChange={e => setFilters({...filters, projectType: e.target.value})}
            >
              <option value="">All Types</option>
              <option value="web">Web Application</option>
              <option value="mobile">Mobile App</option>
              <option value="desktop">Desktop App</option>
              <option value="iot">IoT</option>
              <option value="ai/ml">AI/ML</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-[#0F4C81]">Tech Stack</label>
            <select
              className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all shadow-sm hover:shadow-md bg-white"
              value={filters.techStack}
              onChange={e => setFilters({...filters, techStack: e.target.value})}
            >
              <option value="">All Tech Stacks</option>
              {getUniqueTechStacks().map(tech => (
                <option key={tech} value={tech}>{tech}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-[#0F4C81]">Year</label>
            <select
              className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all shadow-sm hover:shadow-md bg-white"
              value={filters.year}
              onChange={e => setFilters({...filters, year: e.target.value})}
            >
              <option value="">All Years</option>
              {getUniqueYears().map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-[#0F4C81]">Sort By</label>
            <select
              className="w-full border-2 border-[#e2e8f5] rounded-2xl px-4 py-3 focus:border-[#1A73E8] focus:outline-none transition-all shadow-sm hover:shadow-md bg-white"
              value={filters.sortBy}
              onChange={e => setFilters({...filters, sortBy: e.target.value})}
            >
              <option value="createdAt">Newest First</option>
              <option value="updatedAt">Recently Updated</option>
              <option value="title">Title A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {recentActivity.length > 0 && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4 text-[#0A1A2F]">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivity.map((activity, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#00C2FF]"></div>
                <div>
                  <p className="text-sm font-medium text-[#0F4C81]">{activity.message}</p>
                  <p className="text-xs text-[#7c8dae]">
                    {activity.projectTitle} • {new Date(activity.timestamp || activity.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-[#d0ddf0] border-t-[#1A73E8]"></div>
          <p className="mt-2 text-[#5c6f8f]">Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-[#5c6f8f]">No projects found. Be the first to upload one!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(p => (
            <ProjectCard key={p._id} p={p} user={user} onUpdate={loadData} />
          ))}
        </div>
      )}
    </div>
  );
}
