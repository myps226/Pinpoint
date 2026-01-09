
import React, { useState, useEffect, useCallback } from 'react';
import { Project, Pin, AppState } from './types';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';

const STORAGE_KEY = 'pinpoint_app_state';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          projects: parsed.projects || [],
          pins: parsed.pins || [],
          activeProjectId: parsed.activeProjectId || null,
        };
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    return {
      projects: [],
      pins: [],
      activeProjectId: null,
    };
  });

  // Persist state to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const createProject = useCallback((title: string, imageUrl: string) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      title,
      createdAt: Date.now(),
      imageUrl,
    };
    setState(prev => ({
      ...prev,
      projects: [newProject, ...prev.projects],
      activeProjectId: newProject.id
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id),
      pins: prev.pins.filter(p => p.projectId !== id),
      activeProjectId: prev.activeProjectId === id ? null : prev.activeProjectId
    }));
  }, []);

  const setActiveProject = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, activeProjectId: id }));
  }, []);

  const addPin = useCallback((pin: Omit<Pin, 'id' | 'note' | 'emoji'>) => {
    const newPin: Pin = {
      ...pin,
      id: crypto.randomUUID(),
      emoji: '📍',
    };
    setState(prev => ({
      ...prev,
      pins: [...prev.pins, newPin]
    }));
    return newPin.id;
  }, []);

  const updatePin = useCallback((id: string, updates: Partial<Pin>) => {
    setState(prev => ({
      ...prev,
      pins: prev.pins.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  }, []);

  const deletePin = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      pins: prev.pins.filter(p => p.id !== id)
    }));
  }, []);

  const activeProject = state.projects.find(p => p.id === state.activeProjectId) || null;
  const projectPins = state.pins.filter(p => p.projectId === state.activeProjectId);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50 text-gray-900">
      <Sidebar 
        projects={state.projects} 
        activeId={state.activeProjectId} 
        onSelect={setActiveProject}
        onCreate={createProject}
        onDelete={deleteProject}
      />
      
      <main className="flex-1 relative overflow-hidden bg-gray-100 transition-colors">
        {activeProject ? (
          <Editor 
            project={activeProject} 
            pins={projectPins}
            onAddPin={addPin}
            onUpdatePin={updatePin}
            onDeletePin={deletePin}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            </div>
            <h2 className="text-2xl font-bold">Welcome to PinPoint</h2>
            <p className="text-gray-500 mt-2 max-w-sm">
              Select an existing project from the sidebar or create a new one to start annotating your images.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
