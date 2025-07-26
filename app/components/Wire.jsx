import React from 'react';
import { Trash2 } from 'lucide-react';
import { GATE_TYPES } from '../lib/gates';

const Wire = ({ wire, gates, transform, isActive, isSelected, onSelect, onDelete, isRunning }) => {
  const fromGate = gates.find(g => g.id === wire.from.gateId);
  const toGate = gates.find(g => g.id === wire.to.gateId);
  if (!fromGate || !toGate) return null;
  const gateWidth = 80;
  const gateHeight = 60;
  const fromWorldX = fromGate.x + gateWidth;
  const fromWorldY = fromGate.y + gateHeight/2;
  const toGateConfig = GATE_TYPES[toGate.type];
  const toWorldX = toGate.x;
  const toWorldY = toGate.y + gateHeight / (toGateConfig.inputs + 1) * (wire.to.pinIndex + 1);
  const fromX = fromWorldX * transform.scale + transform.x;
  const fromY = fromWorldY * transform.scale + transform.y;
  const toX = toWorldX * transform.scale + transform.x;
  const toY = toWorldY * transform.scale + transform.y;
  const controlX1 = fromX + 50 * transform.scale;
  const controlX2 = toX - 50 * transform.scale;
  const pathData = `M ${fromX} ${fromY} C ${controlX1} ${fromY}, ${controlX2} ${toY}, ${toX} ${toY}`;
  let wireColor = '#000000';
  if (wire.hasBeenEvaluated) {
    wireColor = wire.value === 1 ? '#10B981' : '#EF4444';
  }
  const midX = (fromX + toX) / 2;
  const midY = (fromY + toY) / 2;
  const handleWireClick = (e) => {
    e.stopPropagation();
    if (!isRunning) {
      onSelect(wire.id);
    }
  };
  const handleDeleteClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isRunning) {
      onDelete(wire.id);
    }
  };
  return (
    <>
      <svg 
        className="absolute inset-0"
        style={{ 
          width: '100vw', 
          height: '100vh',
          left: 0,
          top: 0,
          pointerEvents: 'none'
        }}
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <path
          d={pathData}
          stroke={wireColor}
          strokeWidth={isActive ? 4 : (isSelected ? 4 : 3)}
          fill="none"
          strokeDasharray={isActive ? "8,4" : "none"}
          className={`${isActive ? 'animate-pulse' : ''} cursor-pointer`}
          style={{
            filter: isActive ? 'url(#glow)' : 'none',
            pointerEvents: 'stroke'
          }}
          onClick={handleWireClick}
          data-wire="true"
        />
        {wire.value === 1 && isActive && wire.hasBeenEvaluated && (
          <circle 
            r="4" 
            fill="#10B981" 
            className="drop-shadow-lg"
          >
            <animateMotion dur="1.5s" repeatCount="indefinite" path={pathData} />
          </circle>
        )}
        {wire.value === 0 && isActive && wire.hasBeenEvaluated && (
          <circle 
            r="4" 
            fill="#EF4444" 
            className="drop-shadow-lg"
          >
            <animateMotion dur="1.5s" repeatCount="indefinite" path={pathData} />
          </circle>
        )}
      </svg>
      {isSelected && !isRunning && (
        <div
          className="absolute w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 z-10 cursor-pointer"
          style={{
            left: midX - 12,
            top: midY - 12,
            transform: `scale(${1})`,
            pointerEvents: 'auto'
          }}
          onClick={handleDeleteClick}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <Trash2 size={12} />
        </div>
      )}
    </>
  );
};

export default Wire;
