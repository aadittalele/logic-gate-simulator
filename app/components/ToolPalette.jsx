import React from 'react';
import { GATE_TYPES } from '../lib/gates';

const ToolPalette = ({ onAddGate, isRunning }) => {
  return (
    <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg border-2 border-gray-300 p-4 z-10">
      <h3 className="font-bold text-gray-800 mb-3 text-center">Logic Gates</h3>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(GATE_TYPES).map(([type, config]) => (
          <button
            key={type}
            onClick={() => onAddGate(type)}
            disabled={isRunning}
            className={`px-3 py-2 rounded border-2 text-sm font-medium ${
              isRunning 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:shadow-md'
            }`}
            style={{
              borderColor: config.color,
              backgroundColor: `${config.color}10`,
              color: config.color
            }}
          >
            {config.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ToolPalette;
