import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Messages({ user }) {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api.get("/projects/list").then((res) => setProjects(res.data));
  }, []);

  const myChats = projects.filter(
    (project) =>
      project.uploader?._id === user?._id ||
      project.uploader === user?._id ||
      (project.teamMembers || project.members || []).some(
        (m) => m.user?._id === user?._id || m.user === user?._id
      )
  );

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-6">
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Messages</h1>
            <p className="text-sm text-slate-500">Pick a project to jump into its chat room</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {myChats.map((project) => (
          <div key={project._id} className="card flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-800">{project.title}</p>
              <p className="text-xs text-slate-500">{project.projectType}</p>
            </div>
            <Link
              to={`/chat/${project._id}`}
              className="px-4 py-2 text-sm rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100"
            >
              Open Chat
            </Link>
          </div>
        ))}
        {myChats.length === 0 && (
          <div className="card text-center text-sm text-slate-500">
            You are not part of any projects yet.
          </div>
        )}
      </div>
    </div>
  );
}

