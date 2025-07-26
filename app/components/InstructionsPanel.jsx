import React from 'react';

const InstructionsPanel = ({ show, onClose }) => (
  <div
    className={`absolute bottom-4 left-4 max-w-sm z-50 transition-all duration-400 ${show ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-8 scale-95 pointer-events-none'} bg-white rounded-lg shadow-lg border-2 border-gray-300 p-3`}
    style={{ minWidth: '260px' }}
  >
    <button
      className="absolute top-2 right-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full w-7 h-7 flex items-center justify-center border border-gray-300 transition-all duration-200"
      onClick={onClose}
      aria-label="Close Instructions"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#808080" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
    <h4 className="font-bold text-gray-800 mb-2">Instructions</h4>
    <ul className="text-xs text-gray-600 space-y-1">
      <li>• Click on gates from palette to add to canvas</li>
      <li>• Click gate outputs, then inputs to connect</li>
      <li>• Use WASD or arrows to pan</li>
      <li>• Left-click and drag on empty space to pan camera</li>
      <li>• Zoom using mouse wheel and +/-</li>
      <li>• Click INPUT gates to toggle values</li>
      <li>• Select gates/wires and click trash button to remove</li>
      <li>• Use Step button for single calculations</li>
      <li>• Save/Load circuits with buttons in control panel</li>
    </ul>
  </div>
);

export default InstructionsPanel;
