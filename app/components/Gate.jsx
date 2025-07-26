import React from 'react';
import { Trash2 } from 'lucide-react';
import { GATE_TYPES } from '../lib/gates';

const Gate = ({ gate, isSelected, onSelect, onMove, onToggleInput, transform, isExecuting, onStartConnection, wires, onDelete, isRunning }) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });
  const [initialGatePos, setInitialGatePos] = React.useState({ x: 0, y: 0 });
  const [hasMoved, setHasMoved] = React.useState(false);
  const gateRef = React.useRef(null);


  // Mouse and touch support for dragging
  const handlePointerDown = (e) => {
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      if (e.button !== 0) return;
      clientX = e.clientX;
      clientY = e.clientY;
    }
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    setHasMoved(false);
    setDragStart({ x: clientX, y: clientY });
    setInitialGatePos({ x: gate.x, y: gate.y });
    onSelect(gate.id);
  };

  // Optimize gate dragging with requestAnimationFrame
  const dragRafRef = React.useRef();
  const latestDrag = React.useRef({ deltaX: 0, deltaY: 0 });

  const handlePointerMove = React.useCallback((e) => {
    if (!isDragging) return;
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const deltaX = (clientX - dragStart.x) / transform.scale;
    const deltaY = (clientY - dragStart.y) / transform.scale;
    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      setHasMoved(true);
    }
    latestDrag.current = { deltaX, deltaY };
    if (!dragRafRef.current) {
      dragRafRef.current = requestAnimationFrame(() => {
        const { deltaX, deltaY } = latestDrag.current;
        const newX = initialGatePos.x + deltaX;
        const newY = initialGatePos.y + deltaY;
        onMove(gate.id, newX, newY);
        dragRafRef.current = null;
      });
    }
  }, [isDragging, dragStart, initialGatePos, transform.scale, gate.id, onMove]);

  // Clean up RAF on unmount
  React.useEffect(() => {
    return () => {
      if (dragRafRef.current) {
        cancelAnimationFrame(dragRafRef.current);
      }
    };
  }, []);

  const handlePointerUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = React.useCallback((e) => {
    if (!isDragging) return;
    const deltaX = (e.clientX - dragStart.x) / transform.scale;
    const deltaY = (e.clientY - dragStart.y) / transform.scale;
    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      setHasMoved(true);
    }
    const newX = initialGatePos.x + deltaX;
    const newY = initialGatePos.y + deltaY;
    onMove(gate.id, newX, newY);
  }, [isDragging, dragStart, initialGatePos, transform.scale, gate.id, onMove]);

  const handleMouseUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handlePointerMove);
      document.addEventListener('mouseup', handlePointerUp);
      document.addEventListener('touchmove', handlePointerMove);
      document.addEventListener('touchend', handlePointerUp);
      return () => {
        document.removeEventListener('mousemove', handlePointerMove);
        document.removeEventListener('mouseup', handlePointerUp);
        document.removeEventListener('touchmove', handlePointerMove);
        document.removeEventListener('touchend', handlePointerUp);
      };
    }
  }, [isDragging, handlePointerMove, handlePointerUp]);

  const gateConfig = GATE_TYPES[gate.type];
  const width = 80;
  const height = 60;

  const getInputPinColor = (inputIndex) => {
    const connectedWire = wires.find(wire => 
      wire.to.gateId === gate.id && wire.to.pinIndex === inputIndex
    );
    if (connectedWire && connectedWire.hasBeenEvaluated) {
      return connectedWire.value === 1 ? '#10B981' : '#EF4444';
    }
    return '#000000';
  };

  const getOutputPinColor = () => {
    if (gate.output !== null && gate.output !== undefined) {
      return gate.output === 1 ? '#10B981' : '#EF4444';
    }
    return '#000000';
  };

  const handleGateClick = (e) => {
    e.stopPropagation();
    if (gate.type === 'INPUT' && !hasMoved && !isRunning) {
      onToggleInput(gate.id, 0);
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (!isRunning) {
      onDelete(gate.id);
    }
  };

  const handleConnectionClick = (e, type, pinIndex) => {
    e.stopPropagation();
    if (!isRunning) {
      onStartConnection(type, gate.id, pinIndex);
    }
  };

  return (
    <div
      ref={gateRef}
      className={`absolute select-none cursor-move ${
        isSelected ? 'ring-2 ring-blue-400 ring-opacity-50' : ''
      } ${isExecuting ? 'animate-pulse ring-2 ring-yellow-400' : ''}`}
      style={{
        left: gate.x * transform.scale + transform.x,
        top: gate.y * transform.scale + transform.y,
        transform: `scale(${transform.scale})`,
        transformOrigin: 'top left'
      }}
      onMouseDown={handlePointerDown}
      onTouchStart={handlePointerDown}
      data-gate="true"
    >
      {isSelected && !isRunning && (
        <button
          onClick={(e) => { e.stopPropagation(); handleDeleteClick(e); }}
          onTouchEnd={(e) => { e.stopPropagation(); handleDeleteClick(e); }}
          className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 z-10"
          style={{ transform: `scale(${Math.max(1 / transform.scale, 0.5)})` }}
        >
          <Trash2 size={12} />
        </button>
      )}
      <div
        className={`relative bg-white border-2 border-gray-800 rounded-lg shadow-lg hover:shadow-xl`}
        style={{
          width: width,
          height: height,
          borderColor: gateConfig.color,
          backgroundColor: gate.output === 1 ? `${gateConfig.color}20` : 'white'
        }}
        onClick={handleGateClick}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <span 
            className="font-bold text-sm"
            style={{ color: gateConfig.color }}
          >
            {gateConfig.name}
          </span>
        </div>
        {gate.type === 'INPUT' && (
          <div 
            className="absolute inset-0 rounded-md border-6"
            style={{
              borderColor: gate.output === 1 ? '#10B981' : '#EF4444',
              pointerEvents: 'none'
            }}
          />
        )}
        {Array.from({ length: gateConfig.inputs }).map((_, i) => (
          <div
            key={`input-${i}`}
            className="absolute w-3 h-3 rounded-full border-2 cursor-pointer hover:scale-110"
            style={{
              left: -8,
              top: height / (gateConfig.inputs + 1) * (i + 1) - 6,
              backgroundColor: getInputPinColor(i),
              borderColor: '#374151'
            }}
            onClick={(e) => handleConnectionClick(e, 'input', i)}
          />
        ))}
        <div
          className="absolute w-3 h-3 rounded-full border-2 cursor-pointer hover:scale-110"
          style={{
            right: -8,
            top: height / 2 - 6,
            backgroundColor: getOutputPinColor(),
            borderColor: '#374151'
          }}
          onClick={(e) => handleConnectionClick(e, 'output', 0)}
        />
      </div>
    </div>
  );
};

export default Gate;
