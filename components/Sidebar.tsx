
import React, { useState, useRef } from 'react';
import { Project } from '../types';

interface SidebarProps {
  projects: Project[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
  onCreate: (title: string, imageUrl: string) => void;
  onDelete: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ projects, activeId, onSelect, onCreate, onDelete }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreate = () => {
    if (newTitle.trim()) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        onCreate(newTitle, base64);
        setNewTitle('');
        setIsCreating(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <aside className="w-72 bg-white border-r border-gray-200 flex flex-col transition-colors">
      <div className="p-6 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">P</div>
          <h1 className="font-bold text-lg text-gray-900">PinPoint</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
        <div className="flex items-center justify-between px-2 mb-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">My Projects</h2>
          <button 
            onClick={() => setIsCreating(true)}
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            + New
          </button>
        </div>

        {isCreating && (
          <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 mb-4 animate-in fade-in slide-in-from-top-2 duration-200">
            <input 
              autoFocus
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
              placeholder="Project Title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate();
                if (e.key === 'Escape') setIsCreating(false);
              }}
            />
            <div className="flex gap-2 mt-2">
              <button 
                onClick={handleCreate}
                className="flex-1 bg-blue-600 text-white text-xs font-semibold py-1.5 rounded-md hover:bg-blue-700 transition-colors"
              >
                Upload Image
              </button>
              <button 
                onClick={() => setIsCreating(false)}
                className="px-3 py-1.5 text-gray-500 text-xs font-medium rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
        )}

        {projects.length === 0 && !isCreating ? (
          <div className="py-8 text-center px-4">
            <p className="text-sm text-gray-400">No projects yet. Create your first one!</p>
          </div>
        ) : (
          projects.map(p => (
            <div 
              key={p.id}
              className={`group relative flex items-center p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                activeId === p.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'hover:bg-gray-50 text-gray-700'
              }`}
              onClick={() => onSelect(p.id)}
            >
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 shrink-0 border border-black/5">
                <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
              </div>
              <div className="ml-3 overflow-hidden">
                <div className="text-sm font-semibold truncate">{p.title}</div>
                <div className={`text-[10px] uppercase font-bold tracking-tighter opacity-60 ${activeId === p.id ? 'text-white' : 'text-gray-400'}`}>
                  {new Date(p.createdAt).toLocaleDateString()}
                </div>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Delete project and all pins?')) onDelete(p.id);
                }}
                className={`absolute right-2 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg ${
                  activeId === p.id ? 'hover:bg-white/20 text-white' : 'hover:bg-red-100 text-red-500'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
              </button>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600"></div>
          <div>
            <div className="text-xs font-bold text-gray-900">Workspace User</div>
            <div className="text-[10px] text-gray-500">Free Tier</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
