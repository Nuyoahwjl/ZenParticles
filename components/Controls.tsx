import React, { useState } from 'react';
import { ParticleState, ShapeType } from '../types';
import { Maximize, Minimize, Settings2, Palette, Box, Gauge, Sparkles, ChevronLeft, ChevronRight, Menu, Video, VideoOff } from 'lucide-react';

interface ControlsProps {
  state: ParticleState;
  onChange: (newState: Partial<ParticleState>) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const SHAPES = [
  { id: ShapeType.HEART, label: 'Heart' },
  { id: ShapeType.FLOWER, label: 'Flower' },
  { id: ShapeType.GALAXY, label: 'Galaxy' },
  { id: ShapeType.DNA, label: 'DNA Helix' },
  { id: ShapeType.KNOT, label: 'Torus Knot' },
  { id: ShapeType.SATURN, label: 'Saturn' },
  { id: ShapeType.BUDDHA, label: 'Meditate' },
  { id: ShapeType.FIREWORKS, label: 'Fireworks' },
];

const COLORS = [
  '#ff0055', // Pink
  '#00ffff', // Cyan
  '#ffcc00', // Gold
  '#cc00ff', // Purple
  '#00ff66', // Green
];

const Controls: React.FC<ControlsProps> = ({ state, onChange, isFullscreen, onToggleFullscreen }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-4 md:p-6 flex flex-col">
      {/* Header Bar */}
      <div className="flex justify-between items-start pointer-events-auto mb-4">
         {/* Toggle Button for Mobile/Desktop */}
         <div className="flex items-center gap-3">
             <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all active:scale-95 border border-white/5"
                title={isCollapsed ? "Show Controls" : "Hide Controls"}
            >
                {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
            </button>
            
            {/* Title - Fade out when collapsed to save space or keep it? Keeping it looks better. */}
            <div className={`transition-opacity duration-300 ${isCollapsed ? 'opacity-0 md:opacity-100' : 'opacity-100'}`}>
                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tighter drop-shadow-lg">Zen<span className="text-cyan-400">Particles</span></h1>
            </div>
         </div>

        <button 
          onClick={onToggleFullscreen}
          className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all active:scale-95 border border-white/5"
        >
          {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
      </div>

      {/* Main Controls Panel Container */}
      <div className={`pointer-events-auto relative transition-all duration-500 ease-in-out ${
          isCollapsed ? '-translate-x-[120%] opacity-0' : 'translate-x-0 opacity-100'
      }`}>
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl w-full max-w-xs space-y-6 shadow-2xl overflow-y-auto max-h-[80vh] custom-scrollbar">
            
            {/* Visibility Settings (Camera Feed) - Moved to Top */}
            <div>
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-2 text-white/90 text-sm font-medium">
                        {state.showCameraFeed ? <Video size={14} /> : <VideoOff size={14} />}
                        <span>Camera Feed</span>
                    </div>
                    
                    <button 
                        onClick={() => onChange({ showCameraFeed: !state.showCameraFeed })}
                        className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${
                            state.showCameraFeed ? 'bg-cyan-500/50' : 'bg-white/10'
                        }`}
                    >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-md transition-all duration-300 ${
                            state.showCameraFeed ? 'left-6' : 'left-1'
                        }`} />
                    </button>
                </div>
            </div>

            {/* Shape Selector */}
            <div>
                <div className="flex items-center gap-2 text-white/90 mb-3 text-sm font-medium uppercase tracking-wider">
                    <Box size={14} /> Model
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {SHAPES.map((shape) => (
                        <button
                            key={shape.id}
                            onClick={() => onChange({ shape: shape.id })}
                            className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-all duration-200 border truncate ${
                                state.shape === shape.id 
                                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                                : 'bg-white/5 border-transparent text-white/60 hover:bg-white/10'
                            }`}
                        >
                            {shape.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Speed Control */}
            <div>
                <div className="flex items-center gap-2 text-white/90 mb-3 text-sm font-medium uppercase tracking-wider">
                    <Gauge size={14} /> Rotation Speed
                </div>
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                    <span className="text-[10px] text-white/40 font-mono">0.0</span>
                    <input
                        type="range"
                        min="0"
                        max="6"
                        step="0.1"
                        value={state.rotationSpeed}
                        onChange={(e) => onChange({ rotationSpeed: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-cyan-300 transition-all"
                    />
                    <span className="text-[10px] text-white/40 font-mono">6.0</span>
                </div>
            </div>

            {/* Particle Size Control */}
            <div>
                <div className="flex items-center gap-2 text-white/90 mb-3 text-sm font-medium uppercase tracking-wider">
                    <Sparkles size={14} /> Particle Size
                </div>
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                    <span className="text-[10px] text-white/40 font-mono">S</span>
                    <input
                        type="range"
                        min="0.01"
                        max="0.1"
                        step="0.005"
                        value={state.particleSize}
                        onChange={(e) => onChange({ particleSize: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-cyan-300 transition-all"
                    />
                    <span className="text-[10px] text-white/40 font-mono">L</span>
                </div>
            </div>

            {/* Color Selector */}
            <div>
                <div className="flex items-center gap-2 text-white/90 mb-3 text-sm font-medium uppercase tracking-wider">
                    <Palette size={14} /> Color
                </div>
                <div className="flex gap-3 flex-wrap">
                    {COLORS.map((c) => (
                        <button
                            key={c}
                            onClick={() => onChange({ color: c })}
                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                                state.color === c ? 'border-white scale-110 shadow-[0_0_10px_currentColor]' : 'border-transparent opacity-60'
                            }`}
                            style={{ backgroundColor: c, color: c }}
                            aria-label={`Select color ${c}`}
                        />
                    ))}
                    {/* Custom input */}
                    <div className="relative w-8 h-8 overflow-hidden rounded-full border border-white/30 group">
                        <input 
                            type="color" 
                            value={state.color}
                            onChange={(e) => onChange({ color: e.target.value })}
                            className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] p-0 cursor-pointer opacity-0"
                        />
                        <div className="w-full h-full bg-gradient-to-br from-white to-black pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity" />
                        <Settings2 size={12} className="absolute inset-0 m-auto text-white pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Instructions */}
            <div className="bg-white/5 rounded-lg p-3 text-xs text-white/50 leading-relaxed border border-white/5">
                <p><strong className="text-cyan-400">Pinch</strong> to gather particles.</p>
                <p><strong className="text-cyan-400">Open hand</strong> to explode/expand.</p>
                <p className="mt-1"><strong className="text-cyan-400">Swipe Left/Right</strong> to change model.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;