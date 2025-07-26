'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Gate from './components/Gate';
import Wire from './components/Wire';
import ToolPalette from './components/ToolPalette';
import ControlPanel from './components/ControlPanel';
import StatusPanel from './components/StatusPanel';
import SaveSuccess from './components/SaveSuccess';
import InstructionsPanel from './components/InstructionsPanel';
import InstructionsToggleButton from './components/InstructionsToggleButton';
import { GATE_TYPES } from './lib/gates';
import { generateId, distance } from './lib/utils';
import { Loader2 } from 'lucide-react';

// Main Simulator Component
const LogicGateSimulator = () => {
  const [showSaveAnim, setShowSaveAnim] = useState(false);
  const [gates, setGates] = useState([]);
  const [wires, setWires] = useState([]);
  const [selectedGate, setSelectedGate] = useState(null);
  const [selectedWire, setSelectedWire] = useState(null);
  const [connecting, setConnecting] = useState(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [executionOrder, setExecutionOrder] = useState([]);
  const [activeWires, setActiveWires] = useState(new Set());
  const [executingGate, setExecutingGate] = useState(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panInitialTransform, setPanInitialTransform] = useState({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [runningTimeout, setRunningTimeout] = useState(null);
  const autoStepCancelRef = useRef({ cancel: false });
  const canvasRef = useRef(null);

  // Add a new gate near camera center
  const addGate = useCallback((type) => {
    if (isRunning) return;
    
    // Calculate the center of the current camera viewport in world coordinates
    const rect = canvasRef.current?.getBoundingClientRect();
    const viewportCenterX = rect ? rect.width / 2 : window.innerWidth / 2;
    const viewportCenterY = rect ? rect.height / 2 : window.innerHeight / 2;
    
    // Convert viewport center to world coordinates
    const worldCenterX = (viewportCenterX - transform.x) / transform.scale;
    const worldCenterY = (viewportCenterY - transform.y) / transform.scale;
    
    // Add some randomness around the center to avoid overlapping
    const randomOffsetX = (Math.random() - 0.5) * 100; // ±50 pixels
    const randomOffsetY = (Math.random() - 0.5) * 100; // ±50 pixels
    
    const newGate = {
      id: generateId(),
      type,
      x: worldCenterX + randomOffsetX,
      y: worldCenterY + randomOffsetY,
      inputs: new Array(GATE_TYPES[type].inputs).fill(0),
      output: type === 'INPUT' ? 0 : null
    };
    setGates(prev => [...prev, newGate]);
  }, [transform, isRunning]);

  // Delete gate and associated wires
  const deleteGate = useCallback((gateId) => {
    if (isRunning) return;
    
    setGates(prev => prev.filter(gate => gate.id !== gateId));
    setWires(prev => prev.filter(wire => 
      wire.from.gateId !== gateId && wire.to.gateId !== gateId
    ));
    setSelectedGate(null);
  }, [isRunning]);

  // Delete wire
  const deleteWire = useCallback((wireId) => {
    if (isRunning) return;
    
    setWires(prev => prev.filter(wire => wire.id !== wireId));
    setSelectedWire(null);
  }, [isRunning]);

  // Move gate
  const moveGate = useCallback((gateId, x, y) => {
    setGates(prev => prev.map(gate => 
      gate.id === gateId ? { ...gate, x, y } : gate
    ));
  }, []);

  // Toggle input for INPUT gates
  const toggleInput = useCallback((gateId, pinIndex) => {
    if (isRunning) return;
    
    setGates(prev => prev.map(gate => {
      if (gate.id === gateId && gate.type === 'INPUT') {
        const newOutput = gate.output === 1 ? 0 : 1;
        return { ...gate, output: newOutput };
      }
      return gate;
    }));
  }, [isRunning]);

  // Handle connection start
  const handleStartConnection = useCallback((type, gateId, pinIndex) => {
    if (isRunning) return;
    
    if (type === 'output') {
      setConnecting({ type: 'output', gateId, pinIndex });
    } else if (type === 'input' && connecting && connecting.type === 'output') {
      // Create wire
      const existingWire = wires.find(w => w.to.gateId === gateId && w.to.pinIndex === pinIndex);
      if (!existingWire) {
        const newWire = {
          id: generateId(),
          from: { gateId: connecting.gateId, pinIndex: connecting.pinIndex },
          to: { gateId, pinIndex },
          value: 0,
          hasBeenEvaluated: false
        };
        setWires(prev => [...prev, newWire]);
      }
      setConnecting(null);
    }
  }, [connecting, wires, isRunning]);

  // Save functionality using localStorage
  const saveCircuit = useCallback(() => {
    try {
      const circuitData = {
        gates,
        wires,
        transform,
        timestamp: Date.now()
      };
      localStorage.setItem('logicGateSimulator', JSON.stringify(circuitData));
      setShowSaveAnim(true);
      setTimeout(() => setShowSaveAnim(false), 1200);
    } catch (error) {
      console.error('Error saving circuit:', error);
      // Optionally show error animation here
    }
  }, [gates, wires, transform]);

  // Load functionality using localStorage
  const loadCircuit = useCallback(async () => {
    setIsLoading(true);
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    try {
      const savedData = localStorage.getItem('logicGateSimulator');
      if (savedData) {
        const circuitData = JSON.parse(savedData);
        setGates(circuitData.gates || []);
        setWires(circuitData.wires || []);
        setTransform(circuitData.transform || { x: 0, y: 0, scale: 1 });
        // Reset simulation state
        setCurrentStep(0);
        setExecutionOrder([]);
        setIsRunning(false);
        setActiveWires(new Set());
        setExecutingGate(null);
        setSelectedGate(null);
        setSelectedWire(null);
        setConnecting(null);
        // Clear any running timeouts
        if (runningTimeout) {
          clearTimeout(runningTimeout);
          setRunningTimeout(null);
        }
      }
    } catch (error) {
      console.error('Error loading circuit:', error);
    } finally {
      setIsLoading(false);
    }
  }, [runningTimeout]);


  // Handle canvas mouse/touch events for panning
  const handleCanvasPointerDown = useCallback((e) => {
    if (isLoading) return;
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      if (e.button !== 0) return;
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const target = e.target;
    const isEmptySpace = target === canvasRef.current || target.closest('[data-gate]') === null;
    if (isEmptySpace) {
      e.preventDefault();
      setIsPanning(true);
      setPanStart({ x: clientX, y: clientY });
      setPanInitialTransform({ x: transform.x, y: transform.y });
    } else {
      if (connecting) {
        setConnecting(null);
      } else {
        setSelectedGate(null);
        setSelectedWire(null);
      }
    }
  }, [connecting, transform, isLoading]);

  // Optimize camera panning with requestAnimationFrame
  const rafRef = useRef();
  const latestPan = useRef({ deltaX: 0, deltaY: 0 });

  const handleCanvasPointerMove = useCallback((e) => {
    if (isPanning && !isLoading) {
      let clientX, clientY;
      if (e.touches) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      const deltaX = clientX - panStart.x;
      const deltaY = clientY - panStart.y;
      latestPan.current = { deltaX, deltaY };
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          setTransform(prev => ({
            ...prev,
            x: panInitialTransform.x + latestPan.current.deltaX,
            y: panInitialTransform.y + latestPan.current.deltaY
          }));
          rafRef.current = null;
        });
      }
    }
  }, [isPanning, panStart, panInitialTransform, isLoading]);

  // Clean up RAF on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleCanvasPointerUp = useCallback((e) => {
    setIsPanning(false);
  }, []);

  // Handle canvas click (for backward compatibility)
  const handleCanvasClick = useCallback((e) => {
    // This is now handled in handleCanvasMouseDown
  }, []);

  // Topological sort for proper execution order
  const calculateExecutionOrder = useCallback(() => {
    const inDegree = {};
    const adjList = {};
    const allGates = [...gates];
    
    // Initialize
    allGates.forEach(gate => {
      inDegree[gate.id] = 0;
      adjList[gate.id] = [];
    });
    
    // Build graph and calculate in-degrees
    wires.forEach(wire => {
      adjList[wire.from.gateId].push(wire.to.gateId);
      inDegree[wire.to.gateId]++;
    });
    
    // Start with nodes that have no incoming edges (INPUT gates should naturally have 0 in-degree)
    const queue = allGates.filter(gate => inDegree[gate.id] === 0).map(gate => gate.id);
    const result = [];
    
    while (queue.length > 0) {
      const currentId = queue.shift();
      result.push(currentId);
      
      // Update in-degrees of adjacent nodes
      adjList[currentId].forEach(neighborId => {
        inDegree[neighborId]--;
        if (inDegree[neighborId] === 0) {
          queue.push(neighborId);
        }
      });
    }
    
    return result;
  }, [gates, wires]);

  // Execute logic with proper propagation
  const executeGate = useCallback((gateId, currentGates, currentWires) => {
    const gate = currentGates.find(g => g.id === gateId);
    if (!gate) return { gates: currentGates, wires: currentWires };

    const gateConfig = GATE_TYPES[gate.type];
    
    if (gate.type === 'INPUT') {
      // Update wires from INPUT gates
      const updatedWires = currentWires.map(wire => {
        if (wire.from.gateId === gateId) {
          return { 
            ...wire, 
            value: gate.output || 0,
            hasBeenEvaluated: true
          };
        }
        return wire;
      });
      return { gates: currentGates, wires: updatedWires };
    }

    // Get input values from connected wires
    const inputValues = new Array(gateConfig.inputs).fill(0);
    currentWires.forEach(wire => {
      if (wire.to.gateId === gateId && wire.hasBeenEvaluated) {
        inputValues[wire.to.pinIndex] = wire.value || 0;
      }
    });

    const output = gateConfig.logic(inputValues);
    
    // Update the gate
    const updatedGates = currentGates.map(g => 
      g.id === gateId ? { ...g, inputs: inputValues, output } : g
    );

    // Update wires from this gate
    const updatedWires = currentWires.map(wire => {
      if (wire.from.gateId === gateId) {
        return { 
          ...wire, 
          value: output,
          hasBeenEvaluated: true
        };
      }
      return wire;
    });

    return { gates: updatedGates, wires: updatedWires };
  }, []);

  // Run all gates using topological sort with proper state propagation
  const runAll = useCallback(() => {
    if (isRunning) return;
    
    const order = calculateExecutionOrder();
    setExecutionOrder(order);
    
    // Reset wire evaluation states first
    const resetWires = wires.map(wire => ({ ...wire, hasBeenEvaluated: false }));
    setWires(resetWires);
    
    // Execute gates sequentially with proper state propagation
    let currentGates = [...gates];
    let currentWires = [...resetWires];
    
    order.forEach(gateId => {
      const result = executeGate(gateId, currentGates, currentWires);
      currentGates = result.gates;
      currentWires = result.wires;
    });
    
    // Update final state
    setGates(currentGates);
    setWires(currentWires);
    setCurrentStep(order.length);
  }, [calculateExecutionOrder, executeGate, gates, wires, isRunning]);

  // Step execution with proper state propagation
  const step = useCallback(() => {
    if (isRunning) return false;
    
    const order = executionOrder.length > 0 ? executionOrder : calculateExecutionOrder();
    
    if (executionOrder.length === 0) {
      setExecutionOrder(order);
      setCurrentStep(0);
      // Reset wire evaluation states
      setWires(prev => prev.map(wire => ({ ...wire, hasBeenEvaluated: false })));
    }
    
    if (currentStep < order.length) {
      const gateId = order[currentStep];
      setExecutingGate(gateId);
      
      // Execute with current state
      const result = executeGate(gateId, gates, wires);
      setGates(result.gates);
      setWires(result.wires);
      
      // Highlight active wires from this gate
      const gateWires = result.wires.filter(wire => wire.from.gateId === gateId);
      setActiveWires(new Set(gateWires.map(w => w.id)));
      
      // Clear highlights after a short delay
      setTimeout(() => {
        setActiveWires(new Set());
        setExecutingGate(null);
      }, 800);
      
      setCurrentStep(prev => prev + 1);
      return true;
    }
    return false;
  }, [executionOrder, currentStep, calculateExecutionOrder, executeGate, gates, wires, isRunning]);

  // Step with delay and proper state propagation
  const stepWithDelay = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    // Cancel any previous auto step
    autoStepCancelRef.current.cancel = false;
    const order = executionOrder.length > 0 ? executionOrder : calculateExecutionOrder();
    if (executionOrder.length === 0) {
      setExecutionOrder(order);
    }
    // Reset wire evaluation states and clear outputs for all non-INPUT gates
    setWires(prev => prev.map(wire => ({ ...wire, hasBeenEvaluated: false })));
    setGates(prev => prev.map(gate => gate.type === 'INPUT' ? gate : { ...gate, output: null }));
    let currentGates = gates.map(gate => gate.type === 'INPUT' ? gate : { ...gate, output: null });
    let currentWires = wires.map(wire => ({ ...wire, hasBeenEvaluated: false }));
    for (let i = 0; i < order.length; i++) {
      if (autoStepCancelRef.current.cancel) break;
      setCurrentStep(i + 1); // increment before animation so tracker is correct
      setExecutingGate(order[i]);

      // Execute gate
      const result = executeGate(order[i], currentGates, currentWires);
      currentGates = result.gates;
      currentWires = result.wires;
      setGates(currentGates);
      setWires(currentWires);

      // Highlight active wires from this gate
      const gateWires = currentWires.filter(wire => wire.from.gateId === order[i]);
      setActiveWires(new Set(gateWires.map(w => w.id)));
      await new Promise(resolve => setTimeout(resolve, 700));
      setActiveWires(new Set());
      setExecutingGate(null);
    }
    setIsRunning(false);
  }, [isRunning, executionOrder, calculateExecutionOrder, executeGate, gates, wires]);

  // Reset simulation
  const reset = useCallback(() => {
    // Cancel any running auto-step process
    if (runningTimeout) {
      clearTimeout(runningTimeout);
      setRunningTimeout(null);
    }
    // Cancel auto step loop
    autoStepCancelRef.current.cancel = true;
    // Stop running state immediately
    setIsRunning(false);
    // Reset all gates, including clearing outputs for non-INPUT gates
    setGates(prev => prev.map(gate => ({
      ...gate,
      inputs: new Array(GATE_TYPES[gate.type].inputs).fill(0),
      output: gate.type === 'INPUT' ? gate.output : null
    })));
    setWires(prev => prev.map(wire => ({ ...wire, value: 0, hasBeenEvaluated: false })));
    setCurrentStep(0);
    setExecutionOrder([]);
    setActiveWires(new Set());
    setExecutingGate(null);
  }, [runningTimeout]);

  // Mouse-based zoom controls
  const zoomAtPoint = useCallback((factor, mouseX, mouseY) => {
    if (isLoading) return;
    
    setTransform(prev => {
      const newScale = Math.max(0.3, Math.min(3, prev.scale * factor));
      const scaleRatio = newScale / prev.scale;
      
      // Calculate new position to zoom at mouse location
      const newX = mouseX - (mouseX - prev.x) * scaleRatio;
      const newY = mouseY - (mouseY - prev.y) * scaleRatio;
      
      return {
        scale: newScale,
        x: newX,
        y: newY
      };
    });
  }, [isLoading]);

  const zoomIn = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const centerX = rect ? rect.width / 2 : window.innerWidth / 2;
    const centerY = rect ? rect.height / 2 : window.innerHeight / 2;
    zoomAtPoint(1.2, centerX, centerY);
  }, [zoomAtPoint]);

  const zoomOut = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const centerX = rect ? rect.width / 2 : window.innerWidth / 2;
    const centerY = rect ? rect.height / 2 : window.innerHeight / 2;
    zoomAtPoint(1/1.2, centerX, centerY);
  }, [zoomAtPoint]);

  // Mouse wheel zoom at cursor position
  const handleWheel = useCallback((e) => {
    if (isLoading) return;
    
    e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const delta = e.deltaY;
    
    if (delta < 0) {
      zoomAtPoint(1.1, mouseX, mouseY);
    } else {
      zoomAtPoint(1/1.1, mouseX, mouseY);
    }
  }, [zoomAtPoint, isLoading]);

  // Canvas pointer event handlers (for mouse/touch panning)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('mousemove', handleCanvasPointerMove);
    canvas.addEventListener('mouseup', handleCanvasPointerUp);
    canvas.addEventListener('touchmove', handleCanvasPointerMove, { passive: false });
    canvas.addEventListener('touchend', handleCanvasPointerUp, { passive: false });
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('mouseup', handleCanvasPointerUp);
    document.addEventListener('touchend', handleCanvasPointerUp, { passive: false });

    return () => {
      canvas.removeEventListener('mousemove', handleCanvasPointerMove);
      canvas.removeEventListener('mouseup', handleCanvasPointerUp);
      canvas.removeEventListener('touchmove', handleCanvasPointerMove, { passive: false });
      canvas.removeEventListener('touchend', handleCanvasPointerUp, { passive: false });
      canvas.removeEventListener('wheel', handleWheel, { passive: false });
      document.removeEventListener('mouseup', handleCanvasPointerUp);
      document.removeEventListener('touchend', handleCanvasPointerUp, { passive: false });
    };
  }, [handleCanvasPointerMove, handleCanvasPointerUp, handleWheel]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isLoading) return;
      
      const moveSpeed = 20;
      switch (e.key) {
        case 'w':
        case 'ArrowUp':
          setTransform(prev => ({ ...prev, y: prev.y + moveSpeed }));
          break;
        case 's':
        case 'ArrowDown':
          setTransform(prev => ({ ...prev, y: prev.y - moveSpeed }));
          break;
        case 'a':
        case 'ArrowLeft':
          setTransform(prev => ({ ...prev, x: prev.x + moveSpeed }));
          break;
        case 'd':
        case 'ArrowRight':
          setTransform(prev => ({ ...prev, x: prev.x - moveSpeed }));
          break;
        case '+':
        case '=':
          zoomIn();
          break;
        case '-':
          zoomOut();
          break;
        case 'Delete':
        case 'Backspace':
          if (selectedGate && !isRunning) {
            deleteGate(selectedGate);
          } else if (selectedWire && !isRunning) {
            deleteWire(selectedWire);
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [zoomIn, zoomOut, selectedGate, selectedWire, deleteGate, deleteWire, isRunning, isLoading]);

  // Fix Auto Step feature
  const autoStep = async (steps, delay, onStep) => {
    for (let i = 0; i < steps; i++) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      onStep();
    }
  };

  // Unfocus elements when clicking on blank space
  const handleBlankSpaceClick = (onUnselect) => {
    return (e) => {
      if (!e.target.closest('[data-gate], [data-wire]')) {
        onUnselect();
      }
    };
  };

  // Usage in the main component
  useEffect(() => {
    const unselectHandler = handleBlankSpaceClick(() => {
      setSelectedGate(null);
      setSelectedWire(null);
      setConnecting(null);
    });
    document.addEventListener('click', unselectHandler);
    return () => {
      document.removeEventListener('click', unselectHandler);
    };
  }, []);

  // State for instructions panel
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <div className="w-full h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 relative overflow-hidden font-serif">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(139,69,19,0.15) 1px, transparent 0)`,
          backgroundSize: '20px 20px'
        }} />
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3 shadow-xl">
            <Loader2 size={24} className="animate-spin text-blue-500" />
            <span className="text-lg font-semibold">Loading circuit...</span>
          </div>
        </div>
      )}

      {/* Canvas */}
      <div
        ref={canvasRef}
        className={`absolute inset-0 select-none ${
          isLoading ? 'cursor-not-allowed' : 'cursor-crosshair'
        }`}
        onClick={handleCanvasClick}
        onMouseDown={handleCanvasPointerDown}
        onTouchStart={handleCanvasPointerDown}
        onMouseMove={handleCanvasPointerMove}
        onTouchMove={handleCanvasPointerMove}
        onMouseUp={handleCanvasPointerUp}
        onTouchEnd={handleCanvasPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        data-canvas="true"
      >
        {/* Running Animation Label (top center) */}
        {isRunning && (
          <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-50">
            <div className="bg-blue-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 animate-bounce">
              <div className="w-3 h-3 bg-white rounded-full animate-ping"></div>
              <span className="font-semibold">Simulation Running...</span>
            </div>
          </div>
        )}

        {/* Wires */}
        {wires.map(wire => (
          <Wire
            key={wire.id}
            wire={wire}
            gates={gates}
            transform={transform}
            isActive={activeWires.has(wire.id)}
            isSelected={selectedWire === wire.id}
            onSelect={setSelectedWire}
            onDelete={deleteWire}
            isRunning={isRunning}
          />
        ))}

        {/* Gates */}
        {gates.map(gate => (
          <Gate
            key={gate.id}
            gate={gate}
            isSelected={selectedGate === gate.id}
            onSelect={setSelectedGate}
            onMove={moveGate}
            onToggleInput={toggleInput}
            onStartConnection={handleStartConnection}
            transform={transform}
            isExecuting={executingGate === gate.id}
            wires={wires}
            onDelete={deleteGate}
            isRunning={isRunning}
          />
        ))}

        {/* Connection Preview */}
        {connecting && !isRunning && (
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-3 py-1 rounded-full text-sm">
            Click on an input to connect
          </div>
        )}
      </div>

      {/* Tool Palette */}
      <ToolPalette onAddGate={addGate} isRunning={isRunning} />

      {/* Control Panel */}
      <ControlPanel
        onRun={runAll}
        onStep={step}
        onStepWithDelay={stepWithDelay}
        onReset={reset}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onSave={saveCircuit}
        onLoad={loadCircuit}
        isRunning={isRunning}
        canStep={currentStep < executionOrder.length || executionOrder.length === 0}
        currentStep={currentStep}
        totalSteps={executionOrder.length}
        isLoading={isLoading}
      />

      {/* Instructions Toggle Button */}
      <InstructionsToggleButton onClick={() => setShowInstructions(true)} show={showInstructions} />

      {/* Instructions Panel */}
      <InstructionsPanel show={showInstructions} onClose={() => setShowInstructions(false)} />

      {/* Status Panel */}
      <StatusPanel
        gates={gates}
        wires={wires}
        transform={transform}
        isRunning={isRunning}
        currentStep={currentStep}
        executionOrder={executionOrder}
        isLoading={isLoading}
      />

      {/* Save Success Animation */}
      <SaveSuccess show={showSaveAnim} />
    </div>
  );
};

export default LogicGateSimulator;