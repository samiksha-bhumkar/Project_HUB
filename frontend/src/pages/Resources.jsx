import React from "react";

export default function Resources(){
  const resources = [
    { title:"PBL Guide", type:"PDF", link:"#"},
    { title:"GitHub Best Practices", type:"Article", link:"#"},
    { title:"IoT Crash Course", type:"Video", link:"#"}
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">Project Resources</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {resources.map((r,i)=>(
          <div key={i} className="card">
            <div className="font-semibold">{r.title}</div>
            <div className="text-sm text-slate-600 mt-2">{r.type}</div>
            <a href={r.link} className="mt-3 block text-sm text-blue-600">Open</a>
          </div>
        ))}
      </div>
    </div>
  );
}
