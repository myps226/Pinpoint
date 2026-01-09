
import React, { useState, useEffect } from 'react';
import { Pin } from '../types';

interface NotePanelProps {
  pin: Pin;
  onClose: () => void;
  onUpdate: (updates: Partial<Pin>) => void;
  onDelete: () => void;
}

const EMOJIS = ['📍', '📌', '⚠️', '✅', '🏗️', '📐', '💡', '🎨', '🔍', '💬', '🏠', '📦', '🛒', '⚡'];

const NotePanel: React.FC<NotePanelProps> = ({ pin, onClose, onUpdate, onDelete }) => {
  const [text, setText] = useState(pin.note?.text || '');

  useEffect(() => {
    setText(pin.note?.text || '');
  }, [pin.id]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    onUpdate({
      note: {
        id: pin.note?.id || crypto.randomUUID(),
        pinId: pin.id,
        text: newText,
        updatedAt: Date.now()
      }
    });
  };

  const handleEmojiChange = (emoji: string) => {
    onUpdate({ emoji });
  };

  return (
    <div className="w-80 h-full bg-white border-l border-gray-200 shadow-2xl flex flex-col z-20 animate-in slide-in-from-right duration-300">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-bold text-lg text-gray-900">Pin Details</h3>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full text-gray-400"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
        {/* Emoji Selector */}
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Marker Icon</label>
          <div className="grid grid-cols-5 gap-2">
            {EMOJIS.map(emoji => (
              <button
                key={emoji}
                onClick={() => handleEmojiChange(emoji)}
                className={`text-xl p-2 rounded-lg transition-all ${
                  pin.emoji === emoji 
                    ? 'bg-blue-100 ring-2 ring-blue-500 scale-110' 
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Note Editor */}
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Annotation Notes</label>
          <textarea 
            className="w-full h-64 bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 transition-all"
            placeholder="Add detailed information about this location..."
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
          />
          <div className="mt-2 text-[10px] text-gray-400 flex justify-between">
            <span>Coordinates: {pin.xPercent.toFixed(1)}%, {pin.yPercent.toFixed(1)}%</span>
            {pin.note?.updatedAt && (
              <span>Last edited: {new Date(pin.note.updatedAt).toLocaleTimeString()}</span>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-gray-100 space-y-3">
        <button 
          onClick={onDelete}
          className="w-full flex items-center justify-center gap-2 text-red-500 hover:text-red-600 font-semibold text-sm py-2 hover:bg-red-50 rounded-lg transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
          Delete Pin
        </button>
      </div>
    </div>
  );
};

export default NotePanel;
