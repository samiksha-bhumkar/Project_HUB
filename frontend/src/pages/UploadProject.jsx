import React, { useState, useEffect, useRef } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { notify } from "../utils/notify";

export default function UploadProject(){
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
  const [techSuggestions, setTechSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [similarProjects, setSimilarProjects] = useState([]);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Debounced tech stack suggestions
  useEffect(() => {
    if (!form.title || form.title.length < 3) {
      setTechSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      api.get(`/projects/suggest-tech?title=${encodeURIComponent(form.title)}`)
        .then(r => setTechSuggestions(r.data.suggestions || []))
        .catch(() => setTechSuggestions([]));
    }, 500);

    return () => clearTimeout(timer);
  }, [form.title]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      // Create preview for images
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result);
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null);
      }
    }
  };

  const generateSummary = async () => {
    if (!form.title) {
      notify.error("Missing title", "Please enter a project title first");
      return;
    }
    setLoading(true);
    try {
      const response = await api.post("/projects/generate-summary", {
        title: form.title,
        techStack: form.techStack.split(",").map(t => t.trim()).filter(Boolean),
        problemStatement: form.problemStatement
      });
      setForm({ ...form, abstract: response.data.abstract });
    } catch (err) {
      console.error("Failed to generate summary:", err);
    } finally {
      setLoading(false);
    }
  };

  const addTechSuggestion = (tech) => {
    const currentTech = form.techStack.split(",").map(t => t.trim()).filter(Boolean);
    if (!currentTech.includes(tech)) {
      setForm({ ...form, techStack: [...currentTech, tech].join(", ") });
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

      const response = await api.post("/projects/upload", fd, { 
        headers: { "Content-Type": "multipart/form-data" } 
      });

      if (response.data.warning && response.data.similarProjects) {
        setSimilarProjects(response.data.similarProjects);
        const proceed = window.confirm(
          `Warning: Similar projects found. Do you want to proceed anyway?\n\nSimilar projects:\n${response.data.similarProjects.map(sp => `- ${sp.title} (${sp.similarity}% similar)`).join('\n')}`
        );
        if (!proceed) {
          setLoading(false);
          return;
        }
      }

      notify.success("Project uploaded", "Your project is now live");
      navigate("/dashboard");
    } catch (err) {
      if (err.response?.data?.similarProjects) {
        setSimilarProjects(err.response.data.similarProjects);
        notify.error("Duplicate project", err.response?.data?.message || "Similar project exists");
      } else {
        notify.error("Upload failed", err?.response?.data?.message || "Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6">
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Upload New Project</h2>
        
        <div className="space-y-4">
          {/* Title with Tech Suggestions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Project Title *</label>
            <input 
              placeholder="e.g., Smart Waste Management System" 
              className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white" 
              value={form.title} 
              onChange={e => setForm({...form, title: e.target.value})} 
            />
            {techSuggestions.length > 0 && (
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-1">Suggested Tech Stack:</p>
                <div className="flex flex-wrap gap-2">
                  {techSuggestions.map((tech, i) => (
                    <button
                      key={i}
                      onClick={() => addTechSuggestion(tech)}
                      className="text-xs px-3 py-1.5 bg-[#E6F0FF] text-[#1A73E8] rounded-full hover:bg-[#d2e5ff] transition hover:scale-105 font-semibold"
                    >
                      + {tech}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Problem Statement */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Problem Statement</label>
            <textarea 
              placeholder="Describe the problem this project solves..." 
              className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white" 
              rows="3" 
              value={form.problemStatement} 
              onChange={e => setForm({...form, problemStatement: e.target.value})} 
            />
          </div>

          {/* Abstract with AI Generator */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Abstract</label>
              <button
                onClick={generateSummary}
                disabled={loading || !form.title}
                className="text-xs px-3 py-1.5 bg-[#E6F0FF] text-[#1A73E8] rounded-xl hover:bg-[#d2e5ff] transition disabled:opacity-50 font-semibold hover:scale-105"
              >
                {loading ? "Generating..." : "✨ AI Generate"}
              </button>
            </div>
            <textarea 
              placeholder="Project description..." 
              className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white" 
              rows="4" 
              value={form.abstract} 
              onChange={e => setForm({...form, abstract: e.target.value})} 
            />
          </div>

          {/* Tech Stack */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tech Stack (comma separated)</label>
            <input 
              placeholder="React, Node.js, MongoDB" 
              className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white" 
              value={form.techStack} 
              onChange={e => setForm({...form, techStack: e.target.value})} 
            />
          </div>

          {/* Project Type and Year */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Project Type</label>
              <select 
                className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white"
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
                className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white" 
                value={form.year} 
                onChange={e => setForm({...form, year: e.target.value})} 
              />
            </div>
          </div>

          {/* GitHub URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">GitHub URL</label>
            <input 
              placeholder="https://github.com/username/repo" 
              className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white" 
              value={form.githubUrl} 
              onChange={e => setForm({...form, githubUrl: e.target.value})} 
            />
          </div>

          {/* Future Enhancements */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Future Enhancements</label>
            <textarea 
              placeholder="Planned improvements and features..." 
              className="w-full border-2 border-[#e2e8f5] p-3 rounded-2xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white"
              rows="3" 
              value={form.futureEnhancements} 
              onChange={e => setForm({...form, futureEnhancements: e.target.value})} 
            />
          </div>

          {/* File Upload with Preview */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Project File</label>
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
                  <p className="text-gray-500 mb-2">Click to upload or drag and drop</p>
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

          {/* Similar Projects Warning */}
          {similarProjects.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm font-medium text-yellow-800 mb-2">⚠️ Similar Projects Found:</p>
              <ul className="text-xs text-yellow-700 space-y-1">
                {similarProjects.map((sp, i) => (
                  <li key={i}>• {sp.title} ({sp.similarity}% similar)</li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button 
              onClick={submit} 
              disabled={loading}
              className="btn flex-1 disabled:opacity-50"
            >
              {loading ? "Uploading..." : "Upload Project"}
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
