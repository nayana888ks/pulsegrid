// Defines the fake servers the simulator pretends to be.
// Server-3 is deliberately given a "memory_leak" profile so there's
// something real for the ML model to detect later.

module.exports = [
  { id: 1, name: 'Server-1', baselineCpu: 30, baselineMemory: 40, anomalyProfile: null },
  { id: 2, name: 'Server-2', baselineCpu: 50, baselineMemory: 55, anomalyProfile: null },
  { id: 3, name: 'Server-3', baselineCpu: 35, baselineMemory: 45, anomalyProfile: 'memory_leak' },
  { id: 4, name: 'Server-4', baselineCpu: 60, baselineMemory: 50, anomalyProfile: null },
];