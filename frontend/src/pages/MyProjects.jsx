import React, { useEffect, useState } from "react";
import api from "../api";
import ProjectCard from "../components/ProjectCard";

export default function MyProjects({ user }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get("/projects/list")
      .then((res) => {
        const list = res.data.filter(
          (p) =>
            p.uploader?._id === user._id ||
            p.uploader === user._id ||
            (p.teamMembers || p.members || []).some(
              (m) => m.user?._id === user._id || m.user === user._id
            )
        );
        setProjects(list);
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">My Projects</h1>
          <p className="text-sm text-slate-500">Projects you created or joined</p>
        </div>
      </div>
      {loading ? (
        <div className="text-center py-10">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="card text-center py-10 text-slate-500">
          You are not part of any projects yet.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project._id} p={project} user={user} />
          ))}
        </div>
      )}
    </div>
  );
}

