import React from 'react';

const StatusPanel = ({ gates, wires, transform, isRunning, currentStep, executionOrder, isLoading }) => (
  <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg border-2 border-gray-300 p-3">
    <div className="text-sm text-gray-600">
      <div>Gates: {gates.length}</div>
      <div>Connections: {wires.length}</div>
      <div>Zoom: {Math.round(transform.scale * 100)}%</div>
      {isRunning && (
        <div className="text-blue-600 font-semibold">
          Step: {currentStep}/{executionOrder.length}
        </div>
      )}
      {isLoading && (
        <div className="text-purple-600 font-semibold">
          Loading...
        </div>
      )}
    </div>
  </div>
);

export default StatusPanel;
