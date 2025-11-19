/**
 * Aionyx - AI-Powered Cycle Forecasting Engine
 * Main application component with 3D gear visualization
 */

import { useMemo } from 'react';
import { CosmicScene } from './ui';
import { generateGearsFromCycles } from './data/gearGenerator';
import type { Cycle } from './types/cycle';
import './App.css';

function App() {
  // Demo cycles for visualization
  const demoCycles = useMemo<Cycle[]>(() => [
    {
      id: 'solar-year',
      name: 'Solar Year',
      period: 365.25,
      phaseOffset: 0,
      influenceWeight: 0.9,
      dataSource: { type: 'manual' },
      color: '#FFD700',
      category: 'astronomical',
      metadata: {},
    },
    {
      id: 'lunar-month',
      name: 'Lunar Month',
      period: 29.53,
      phaseOffset: 0.25,
      influenceWeight: 0.7,
      dataSource: { type: 'manual' },
      color: '#C0C0C0',
      category: 'astronomical',
      metadata: {},
    },
    {
      id: 'bitcoin-halving',
      name: 'Bitcoin Halving',
      period: 1460,
      phaseOffset: 0.5,
      influenceWeight: 0.8,
      dataSource: { type: 'manual' },
      color: '#FF6B35',
      category: 'financial',
      metadata: {},
    },
  ], []);

  // Generate gears from cycles
  const gears = useMemo(() => generateGearsFromCycles(demoCycles), [demoCycles]);

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, padding: 0 }}>
      <CosmicScene gears={gears} />
      
      {/* Overlay UI */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        color: '#fff',
        fontFamily: 'monospace',
        fontSize: '14px',
        textShadow: '0 0 10px rgba(0,0,0,0.8)',
        pointerEvents: 'none',
      }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>AIONYX</h1>
        <p style={{ margin: '5px 0', opacity: 0.7 }}>Cycle Forecasting Engine</p>
        <p style={{ margin: '5px 0', fontSize: '12px', opacity: 0.5 }}>
          {gears.length} cycles active
        </p>
      </div>
    </div>
  );
}

export default App;
