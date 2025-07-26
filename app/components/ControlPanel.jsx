import React from 'react';
import { Save, FolderOpen, Loader2, Play, SkipForward, Square, ZoomIn, ZoomOut } from 'lucide-react';

const ControlPanel = ({ 
  onRun, 
  onStep, 
  onStepWithDelay, 
  onReset, 
  onZoomIn, 
  onZoomOut, 
  onSave, 
  onLoad, 
  isRunning, 
  canStep, 
  currentStep, 
  totalSteps,
  isLoading 
}) => {
  return (
    <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg border-2 border-gray-300 p-4 z-10">
      <div className="flex flex-col gap-2">
        <h3 className="font-bold text-gray-800 text-center mb-2">Controls</h3>
        {totalSteps > 0 && (
          <div className="mb-2 text-center">
            <div className="text-xs text-gray-600 mb-1">
              Step: {currentStep}/{totalSteps}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        )}
        <div className="flex gap-2 mb-2">
          <button
            onClick={onSave}
            disabled={isRunning || isLoading}
            className="flex items-center gap-1 px-3 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600 disabled:opacity-50 text-sm"
          >
            <Save size={14} />
            Save
          </button>
          <button
            onClick={onLoad}
            disabled={isRunning || isLoading}
            className="flex items-center gap-1 px-3 py-2 bg-teal-500 text-white rounded hover:bg-teal-600 disabled:opacity-50 text-sm"
          >
            {isLoading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Loading
              </>
            ) : (
              <>
                <FolderOpen size={14} />
                Load
              </>
            )}
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onRun}
            disabled={isRunning || isLoading}
            className="flex items-center gap-1 px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 text-sm"
          >
            <Play size={14} />
            Run All
          </button>
          <button
            onClick={onStep}
            disabled={isRunning || isLoading}
            className={`flex items-center gap-1 px-3 py-2 text-white rounded text-sm ${
              canStep 
                ? 'bg-blue-500 hover:bg-blue-600 animate-pulse' 
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            <SkipForward size={14} />
            Step {canStep ? `(${currentStep + 1})` : ''}
          </button>
        </div>
        <button
          onClick={onStepWithDelay}
          disabled={isRunning || isLoading}
          className="flex items-center gap-1 px-3 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50 text-sm"
        >
          <SkipForward size={14} />
          Auto Step
        </button>
        <button
          onClick={onReset}
          disabled={isLoading}
          className="flex items-center gap-1 px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 text-sm"
        >
          <Square size={14} />
          Reset
        </button>
        <div className="flex gap-2 mt-2">
          <button
            onClick={onZoomIn}
            disabled={isLoading}
            className="flex items-center gap-1 px-2 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50 text-sm"
          >
            <ZoomIn size={14} />
          </button>
          <button
            onClick={onZoomOut}
            disabled={isLoading}
            className="flex items-center gap-1 px-2 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50 text-sm"
          >
            <ZoomOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
