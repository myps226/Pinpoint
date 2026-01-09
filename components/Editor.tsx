
import React, { useState, useRef, useEffect } from 'react';
import { Project, Pin } from '../types';
import PinMarker from './PinMarker';
import NotePanel from './NotePanel';
import { exportPinsToCSV } from '../utils/csv';

interface EditorProps {
  project: Project;
  pins: Pin[];
  onAddPin: (pin: Omit<Pin, 'id' | 'note' | 'emoji'>) => string;
  onUpdatePin: (id: string, updates: Partial<Pin>) => void;
  onDeletePin: (id: string) => void;
}

const Editor: React.FC<EditorProps> = ({ project, pins, onAddPin, onUpdatePin, onDeletePin }) => {
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hasMoved, setHasMoved] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Constants for zoom
  const MIN_ZOOM = 0.1;
  const MAX_ZOOM = 5;
  const ZOOM_STEP = 0.1;

  const handleZoom = (delta: number, mouseX?: number, mouseY?: number) => {
    setZoom((prevZoom) => {
      const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prevZoom + delta));
      
      // If mouse coordinates are provided, zoom relative to cursor (Google Maps style)
      if (mouseX !== undefined && mouseY !== undefined && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const cx = mouseX - rect.left;
        const cy = mouseY - rect.top;

        const zoomRatio = newZoom / prevZoom;
        setPan(prevPan => ({
          x: cx - (cx - prevPan.x) * zoomRatio,
          y: cy - (cy - prevPan.y) * zoomRatio
        }));
      }
      
      return newZoom;
    });
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
    handleZoom(delta, e.clientX, e.clientY);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', onWheel, { passive: false });
    }
    return () => {
      if (container) container.removeEventListener('wheel', onWheel);
    };
  }, [zoom]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setHasMoved(false);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;
    if (Math.abs(newX - pan.x) > 2 || Math.abs(newY - pan.y) > 2) {
      setHasMoved(true);
    }
    setPan({ x: newX, y: newY });
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDragging && !hasMoved) {
      handleClick(e);
    }
    setIsDragging(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (activePinId) {
      setActivePinId(null);
      return;
    }
    if (!imageRef.current || !containerRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    if (
      e.clientX >= rect.left && 
      e.clientX <= rect.right && 
      e.clientY >= rect.top && 
      e.clientY <= rect.bottom
    ) {
      const x = (e.clientX - rect.left) / rect.width * 100;
      const y = (e.clientY - rect.top) / rect.height * 100;
      const newId = onAddPin({
        projectId: project.id,
        xPercent: x,
        yPercent: y
      });
      setActivePinId(newId);
    }
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleExport = () => {
    exportPinsToCSV(project.title, pins);
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePinId(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const activePin = pins.find(p => p.id === activePinId);

  return (
    <div className="flex flex-col h-full w-full select-none">
      {/* Header bar */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-30">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-bold text-gray-900">{project.title}</h2>
          <div className="h-4 w-px bg-gray-200"></div>
          <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2.5 py-1 rounded-full">
            {pins.length} Pins
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={resetView}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 text-xs font-bold transition-colors"
            title="Reset View"
          >
            Reset
          </button>
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button 
              onClick={() => handleZoom(-ZOOM_STEP)}
              className="p-1.5 hover:bg-white rounded-md text-gray-500 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>
            </button>
            <span className="text-xs font-bold text-gray-600 w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button 
              onClick={() => handleZoom(ZOOM_STEP)}
              className="p-1.5 hover:bg-white rounded-md text-gray-500 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            </button>
          </div>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-white border border-gray-200 hover:border-blue-500 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            Export CSV
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        <div 
          ref={containerRef}
          className={`flex-1 overflow-hidden bg-gray-100 relative cursor-${isDragging ? 'grabbing' : 'grab'}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => setIsDragging(false)}
        >
          <div 
            className="absolute transition-transform duration-75 will-change-transform"
            style={{ 
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
              left: '50%',
              top: '50%',
              marginLeft: imageRef.current ? -(imageRef.current.naturalWidth / 2 || 400) : -400,
              marginTop: imageRef.current ? -(imageRef.current.naturalHeight / 2 || 300) : -300,
            }}
          >
            <div className="relative inline-block">
              <img 
                ref={imageRef}
                src={project.imageUrl} 
                alt={project.title} 
                className="max-w-none rounded-lg shadow-sm block"
                onDragStart={(e) => e.preventDefault()}
              />
              {pins.map(pin => (
                <PinMarker 
                  key={pin.id} 
                  pin={pin} 
                  isActive={activePinId === pin.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePinId(pin.id);
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {activePin && (
          <NotePanel 
            pin={activePin} 
            onClose={() => setActivePinId(null)}
            onUpdate={(updates) => onUpdatePin(activePin.id, updates)}
            onDelete={() => {
              onDeletePin(activePin.id);
              setActivePinId(null);
            }}
          />
        )}
      </div>
      
      {!activePin && !isDragging && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-md text-white px-4 py-2.5 rounded-full text-xs font-medium border border-white/10 shadow-xl pointer-events-none transition-all">
          🖱️ Scroll to zoom • Drag to pan • Click to pin
        </div>
      )}
    </div>
  );
};

export default Editor;
