import React, { useEffect, useState } from "react";
import api from "../api";
import { notify } from "../utils/notify";

export default function Requests({ user }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/projects/list")
      .then((res) => setProjects(res.data))
      .finally(() => setLoading(false));
  }, []);

  const myRequests = projects.filter((project) =>
    project.pendingMembers?.some((m) => (m.user?._id || m.user) === user?._id)
  );

  const incomingRequests = projects.filter(
    (project) =>
      (project.uploader?._id === user?._id || project.uploader === user?._id) &&
      (project.pendingMembers?.length || 0) > 0
  );

  const handleMemberRequest = async (projectId, userId, action) => {
    try {
      await api.post("/projects/handle-member-request", { projectId, userId, action });
      notify.success(
        "Request updated",
        action === "approve" ? "Member added successfully" : "Request declined"
      );
      const refreshed = await api.get("/projects/list");
      setProjects(refreshed.data);
    } catch (err) {
      notify.error("Unable to update request", err?.response?.data?.message || "Please try again");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Requests Center</h1>
          <p className="text-sm text-slate-500">Manage requests you sent and received</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          <section className="card">
            <h2 className="text-lg font-semibold mb-4">My Requests</h2>
            {myRequests.length === 0 ? (
              <p className="text-sm text-slate-500">You have no pending requests.</p>
            ) : (
              <div className="space-y-3">
                {myRequests.map((project) => (
                  <div
                    key={project._id}
                    className="flex items-center justify-between bg-slate-50 p-3 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{project.title}</p>
                      <p className="text-xs text-slate-500">Waiting for approval</p>
                    </div>
                    <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                      Requested
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 className="text-lg font-semibold mb-4">Incoming Requests</h2>
            {incomingRequests.length === 0 ? (
              <p className="text-sm text-slate-500">No pending requests for your projects.</p>
            ) : (
              <div className="space-y-4">
                {incomingRequests.map((project) => (
                  <div key={project._id} className="border border-slate-100 rounded-xl p-3">
                    <p className="text-sm font-semibold mb-2">{project.title}</p>
                    <div className="space-y-2">
                      {project.pendingMembers.map((pending, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between bg-white p-2 rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-sm">
                              {pending.user?.name || "Unknown user"}
                            </p>
                            <p className="text-xs text-slate-500 capitalize">{pending.role}</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleMemberRequest(project._id, pending.user?._id || pending.user, "approve")
                              }
                              className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-700 hover:bg-green-200"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() =>
                                handleMemberRequest(project._id, pending.user?._id || pending.user, "reject")
                              }
                              className="text-xs px-3 py-1 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

