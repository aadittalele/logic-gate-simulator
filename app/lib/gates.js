export const GATE_TYPES = {
  AND: { 
    name: 'AND', 
    inputs: 2, 
    outputs: 1, 
    color: '#8B5CF6',
    logic: (inputs) => inputs.every(i => i === 1) ? 1 : 0
  },
  OR: { 
    name: 'OR', 
    inputs: 2, 
    outputs: 1, 
    color: '#F59E0B',
    logic: (inputs) => inputs.some(i => i === 1) ? 1 : 0
  },
  NOT: { 
    name: 'NOT', 
    inputs: 1, 
    outputs: 1, 
    color: '#EF4444',
    logic: (inputs) => inputs[0] === 1 ? 0 : 1
  },
  XOR: { 
    name: 'XOR', 
    inputs: 2, 
    outputs: 1, 
    color: '#10B981',
    logic: (inputs) => inputs.filter(i => i === 1).length === 1 ? 1 : 0
  },
  NAND: { 
    name: 'NAND', 
    inputs: 2, 
    outputs: 1, 
    color: '#6B7280',
    logic: (inputs) => inputs.every(i => i === 1) ? 0 : 1
  },
  INPUT: { 
    name: 'INPUT', 
    inputs: 0, 
    outputs: 1, 
    color: '#3B82F6',
    logic: () => 0
  }
};
