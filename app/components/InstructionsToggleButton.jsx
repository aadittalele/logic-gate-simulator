import React from 'react';

const InstructionsToggleButton = ({ onClick, show }) => (
  <button
    className="absolute bottom-4 left-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full shadow-lg border border-gray-300 w-12 h-12 flex items-center justify-center z-50 transition-all duration-200"
    style={{ display: show ? 'none' : 'flex' }}
    onClick={onClick}
    aria-label="Show Instructions"
  >
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#808080" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="8"/></svg>
  </button>
);

export default InstructionsToggleButton;
