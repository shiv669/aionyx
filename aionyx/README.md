# Aionyx: The AI Resurrection of the World's First Computer

Aionyx resurrects the Antikythera Mechanism—the world's first analog computer—and transforms it into a modern AI-powered cycle forecasting engine. Using a living digital gear-system that visually represents time, users can combine ancient astronomical logic with real-world data cycles to predict future events.

## 🎯 Project Vision

Aionyx introduces a new class of forecasting interface that blends ancient mechanical computation with modern AI insight, creating a tool that is both visually unforgettable and commercially meaningful.

### Key Features

- **Digital Gear Engine**: Custom simulation where each gear represents a real-world cycle
- **Time Crank**: Interactive control to explore how cycles evolve across time
- **Multi-Cycle Forecasting**: Combine cycles to see pattern interactions
- **AI Insight Panel**: Explanations, predictions, and anomaly detection
- **MCP Data Modules**: Real-world data integration (weather, finance, lunar, energy)
- **Cosmic UI**: Living mechanical interface with glowing gears and smooth animations
- **Ancient + Modern Modes**: Switch between historical Antikythera and contemporary forecasting

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Testing

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Open test UI
npm run test:ui
```

### Build

```bash
npm run build
```

## 🏗️ Project Structure

```
src/
├── engine/     # Core cycle simulation and gear engine
├── ui/         # React components and 3D visualization
├── data/       # IndexedDB persistence and MCP integration
├── ai/         # AI insight engine
├── types/      # TypeScript type definitions
└── test/       # Test utilities and setup
```

## 🧪 Testing Strategy

Aionyx uses a dual testing approach:

- **Unit Tests**: Verify specific examples and edge cases
- **Property-Based Tests**: Verify universal properties using fast-check (100+ iterations per property)

Each property-based test is tagged with its corresponding design property for traceability.

## 🎨 Technology Stack

- **Frontend**: React 18 + TypeScript
- **3D Rendering**: Three.js + React Three Fiber
- **State Management**: Zustand
- **Persistence**: IndexedDB (via idb)
- **Animation**: Framer Motion + GSAP
- **Testing**: Vitest + fast-check
- **Build**: Vite

## 📖 Documentation

See `.kiro/specs/aionyx-cycle-engine/` for:
- `requirements.md` - User stories and acceptance criteria
- `design.md` - Architecture and correctness properties
- `tasks.md` - Implementation plan

## 🏆 Kiroween Hackathon

This project is built for the Kiroween hackathon in the **Resurrection** category, bringing dead technology (Antikythera Mechanism) back to life with modern AI.

### Kiro Features Used

- ✅ Spec-driven development
- ✅ MCP modules for data integration
- ✅ Property-based testing
- ✅ Structured requirements and design

## 📝 License

MIT

## 🙏 Acknowledgments

Inspired by the Antikythera Mechanism, discovered in 1901 and dated to ~100 BCE, the world's first known analog computer used for astronomical predictions.
