import React, { useState, useEffect, useRef } from "react";
import api from "../api";
import { useNavigate, useParams } from "react-router-dom";
import { notify } from "../utils/notify";

export default function UpdateProject(){
  const { id } = useParams();
  const [form, setForm] = useState({ 
    title: "", 
    abstract: "", 
    techStack: "", 
    githubUrl: "",
    problemStatement: "",
    futureEnhancements: "",
    projectType: "web",
    year: ""
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingProject, setLoadingProject] = useState(true);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      api.get(`/projects/${id}`)
        .then(r => {
          const project = r.data;
          setForm({
            title: project.title || "",
            abstract: project.abstract || "",
            techStack: (project.techStack || []).join(", "),
            githubUrl: project.githubUrl || "",
            problemStatement: project.problemStatement || "",
            futureEnhancements: project.futureEnhancements || "",
            projectType: project.projectType || "web",
            year: project.year || ""
          });
          setLoadingProject(false);
        })
        .catch(err => {
          notify.error("Unable to load project", err?.response?.data?.message || "Something went wrong");
          navigate("/dashboard");
        });
    }
  }, [id, navigate]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result);
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null);
      }
    }
  };

  const submit = async () => {
    if (!form.title) {
      notify.error("Title required", "Project title is mandatory");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("abstract", form.abstract);
      fd.append("techStack", form.techStack);
      fd.append("githubUrl", form.githubUrl);
      fd.append("problemStatement", form.problemStatement);
      fd.append("futureEnhancements", form.futureEnhancements);
      fd.append("projectType", form.projectType);
      fd.append("year", form.year);
      if(file) fd.append("file", file);

      const response = await api.put(`/projects/update/${id}`, fd, { 
        headers: { "Content-Type": "multipart/form-data" } 
      });

      if (response.data.message) {
        notify.success("Project updated", response.data.message);
      } else {
        notify.success("Project updated", "Changes have been saved");
      }
      navigate("/dashboard");
    } catch (err) {
      notify.error("Update failed", err?.response?.data?.message || "Please try again");
    } finally {
      setLoading(false);
    }
  };

  if (loadingProject) {
    return <div className="max-w-4xl mx-auto mt-10 p-6 text-center">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6">
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Update Project</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Project Title *</label>
            <input 
              placeholder="Project Title" 
              className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition" 
              value={form.title} 
              onChange={e => setForm({...form, title: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Problem Statement</label>
            <textarea 
              placeholder="Describe the problem this project solves..." 
              className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition" 
              rows="3" 
              value={form.problemStatement} 
              onChange={e => setForm({...form, problemStatement: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Abstract</label>
            <textarea 
              placeholder="Project description..." 
              className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition" 
              rows="4" 
              value={form.abstract} 
              onChange={e => setForm({...form, abstract: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tech Stack (comma separated)</label>
            <input 
              placeholder="React, Node.js, MongoDB" 
              className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition" 
              value={form.techStack} 
              onChange={e => setForm({...form, techStack: e.target.value})} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Project Type</label>
              <select 
                className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition"
                value={form.projectType}
                onChange={e => setForm({...form, projectType: e.target.value})}
              >
                <option value="web">Web Application</option>
                <option value="mobile">Mobile App</option>
                <option value="desktop">Desktop App</option>
                <option value="iot">IoT</option>
                <option value="ai/ml">AI/ML</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <input 
                type="text"
                placeholder="e.g., 2024" 
                className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition" 
                value={form.year} 
                onChange={e => setForm({...form, year: e.target.value})} 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">GitHub URL</label>
            <input 
              placeholder="https://github.com/username/repo" 
              className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition" 
              value={form.githubUrl} 
              onChange={e => setForm({...form, githubUrl: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Future Enhancements</label>
            <textarea 
              placeholder="Planned improvements and features..." 
              className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition" 
              rows="3" 
              value={form.futureEnhancements} 
              onChange={e => setForm({...form, futureEnhancements: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Update Project File (optional)</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition">
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                onChange={handleFileChange}
              />
              {filePreview ? (
                <div className="space-y-2">
                  <img src={filePreview} alt="Preview" className="max-h-32 mx-auto rounded" />
                  <p className="text-sm text-gray-600">{file.name}</p>
                  <button
                    onClick={() => {
                      setFile(null);
                      setFilePreview(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="text-xs text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ) : file ? (
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">📄 {file.name}</p>
                  <button
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="text-xs text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-gray-500 mb-2">Click to upload new file</p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                  >
                    Choose File
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button 
              onClick={submit} 
              disabled={loading}
              className="btn flex-1 disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Project"}
            </button>
            <button 
              onClick={() => navigate("/dashboard")} 
              className="px-6 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

