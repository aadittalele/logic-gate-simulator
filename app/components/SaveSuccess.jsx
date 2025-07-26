import React from 'react';

const SaveSuccess = ({ show }) => (
  show ? (
    <div className="fixed left-1/2 bottom-20 transform -translate-x-1/2 z-[100] animate-bounce transition-all duration-300">
      <div className="bg-white border border-gray-300 rounded-full shadow-lg px-6 py-2 text-green-600 font-bold text-sm flex items-center gap-2" style={{ minWidth: '120px' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
        <span>Saved!</span>
      </div>
    </div>
  ) : null
);

export default SaveSuccess;
