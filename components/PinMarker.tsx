
import React from 'react';
import { Pin } from '../types';

interface PinMarkerProps {
  pin: Pin;
  isActive: boolean;
  onClick: (e: React.MouseEvent) => void;
}

const PinMarker: React.FC<PinMarkerProps> = ({ pin, isActive, onClick }) => {
  return (
    <div 
      className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 select-none ${
        isActive ? 'scale-150 z-20' : 'hover:scale-125 z-10'
      }`}
      style={{ 
        left: `${pin.xPercent}%`, 
        top: `${pin.yPercent}%`
      }}
      onClick={onClick}
    >
      <div className={`
        w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-lg border-2
        ${isActive ? 'border-blue-500 scale-110 shadow-blue-500/40' : 'border-white'}
      `}>
        <span className="text-2xl drop-shadow-md">{pin.emoji}</span>
      </div>
      {isActive && (
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white animate-ping opacity-75"></div>
      )}
    </div>
  );
};

export default PinMarker;
