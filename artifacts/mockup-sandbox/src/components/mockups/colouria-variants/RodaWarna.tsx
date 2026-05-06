import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, CheckCircle2 } from 'lucide-react';

type Tab = 'Sekunder' | 'Tertier';

interface ColorSegment {
  id: string;
  name: string;
  hex: string;
}

const PRIMERS: ColorSegment[] = [
  { id: 'merah', name: 'Merah', hex: '#FF2D2D' },
  { id: 'kuning', name: 'Kuning', hex: '#FFD700' },
  { id: 'biru', name: 'Biru', hex: '#1A56FF' },
];

const SEKUNDERS: ColorSegment[] = [
  { id: 'merah', name: 'Merah', hex: '#FF2D2D' },
  { id: 'oren', name: 'Oren', hex: '#FF8C00' },
  { id: 'kuning', name: 'Kuning', hex: '#FFD700' },
  { id: 'hijau', name: 'Hijau', hex: '#22C55E' },
  { id: 'biru', name: 'Biru', hex: '#1A56FF' },
  { id: 'ungu', name: 'Ungu', hex: '#9333EA' },
];

const MIX_RESULTS: Record<string, { name: string; hex: string }> = {
  // Sekunder mixes
  'merah-biru': { name: 'Ungu', hex: '#800080' },
  'biru-merah': { name: 'Ungu', hex: '#800080' },
  'merah-kuning': { name: 'Oren', hex: '#FFA500' },
  'kuning-merah': { name: 'Oren', hex: '#FFA500' },
  'biru-kuning': { name: 'Hijau', hex: '#008000' },
  'kuning-biru': { name: 'Hijau', hex: '#008000' },
  
  // Tertier mixes
  'merah-oren': { name: 'Merah-Jingga', hex: '#FF4500' },
  'oren-merah': { name: 'Merah-Jingga', hex: '#FF4500' },
  'merah-ungu': { name: 'Merah-Ungu', hex: '#C71585' },
  'ungu-merah': { name: 'Merah-Ungu', hex: '#C71585' },
  'kuning-hijau': { name: 'Kuning-Hijau', hex: '#9ACD32' },
  'hijau-kuning': { name: 'Kuning-Hijau', hex: '#9ACD32' },
  'kuning-oren': { name: 'Kuning-Oren', hex: '#FFD700' },
  'oren-kuning': { name: 'Kuning-Oren', hex: '#FFD700' },
  'biru-hijau': { name: 'Biru-Hijau', hex: '#008B8B' },
  'hijau-biru': { name: 'Biru-Hijau', hex: '#008B8B' },
  'biru-ungu': { name: 'Biru-Ungu', hex: '#4B0082' },
  'ungu-biru': { name: 'Biru-Ungu', hex: '#4B0082' },
};

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians)
  };
}

function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  const d = [
    "M", start.x, start.y,
    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
    "L", x, y,
    "Z"
  ].join(" ");

  return d;
}

export function RodaWarna() {
  const [activeTab, setActiveTab] = useState<Tab>('Sekunder');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mixResult, setMixResult] = useState<{name: string, hex: string} | null>(null);

  const segments = activeTab === 'Sekunder' ? PRIMERS : SEKUNDERS;
  const anglePerSegment = 360 / segments.length;

  useEffect(() => {
    setSelectedIds([]);
    setMixResult(null);
  }, [activeTab]);

  useEffect(() => {
    if (selectedIds.length === 2) {
      const key = `${selectedIds[0]}-${selectedIds[1]}`;
      const result = MIX_RESULTS[key];
      if (result) {
        setMixResult(result);
      } else {
        setMixResult({ name: 'Tiada Campuran', hex: '#9ca3af' });
      }
    } else {
      setMixResult(null);
    }
  }, [selectedIds]);

  const handleSegmentClick = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(s => s !== id));
    } else if (selectedIds.length < 2) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds([selectedIds[1], id]);
    }
  };

  const handleReset = () => {
    setSelectedIds([]);
  };

  const wheelSize = 300;
  const center = wheelSize / 2;

  return (
    <div className="w-[390px] h-screen bg-[#fafafa] flex flex-col font-sans overflow-hidden border border-gray-200 shadow-xl relative text-slate-800">
      
      {/* Header / Tabs */}
      <div className="px-6 py-8 flex flex-col items-center">
        <h1 className="text-2xl font-bold tracking-tight mb-6">COLOURIA</h1>
        
        <div className="flex bg-gray-200/80 p-1 rounded-full w-full max-w-[280px]">
          <button
            onClick={() => setActiveTab('Sekunder')}
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
              activeTab === 'Sekunder' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'
            }`}
          >
            Sekunder
          </button>
          <button
            onClick={() => setActiveTab('Tertier')}
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
              activeTab === 'Tertier' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'
            }`}
          >
            Tertier
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-start pt-4 relative">
        <p className="text-sm font-medium text-slate-500 mb-8">Sentuh 2 warna untuk mencampurkan</p>
        
        <div className="relative" style={{ width: wheelSize, height: wheelSize }}>
          {/* SVG Wheel */}
          <svg width={wheelSize} height={wheelSize} viewBox={`0 0 ${wheelSize} ${wheelSize}`}>
            {/* Segments */}
            {segments.map((seg, i) => {
              const startAngle = i * anglePerSegment;
              const endAngle = (i + 1) * anglePerSegment;
              const isSelected = selectedIds.includes(seg.id);
              
              return (
                <g key={seg.id} className="transition-transform origin-center cursor-pointer" onClick={() => handleSegmentClick(seg.id)}>
                  <path
                    d={describeArc(center, center, center - 20, startAngle, endAngle)}
                    fill={seg.hex}
                    stroke={isSelected ? 'white' : 'transparent'}
                    strokeWidth={isSelected ? 6 : 0}
                    className="transition-all duration-300"
                    style={{
                      filter: isSelected ? 'drop-shadow(0px 4px 12px rgba(0,0,0,0.3))' : 'none'
                    }}
                  />
                </g>
              );
            })}

            {/* Labels outside */}
            {segments.map((seg, i) => {
              const midAngle = i * anglePerSegment + (anglePerSegment / 2);
              const labelPos = polarToCartesian(center, center, center - 4, midAngle);
              return (
                <text
                  key={`label-${seg.id}`}
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  className="text-[10px] font-bold fill-slate-400"
                  style={{
                    transform: `rotate(${midAngle + 90 > 180 && midAngle + 90 < 360 ? midAngle + 270 : midAngle + 90}deg)`,
                    transformOrigin: `${labelPos.x}px ${labelPos.y}px`
                  }}
                >
                  {seg.name.toUpperCase()}
                </text>
              );
            })}

            {/* Animated Rays */}
            <AnimatePresence>
              {selectedIds.length === 2 && mixResult && selectedIds.map(id => {
                const index = segments.findIndex(s => s.id === id);
                if (index === -1) return null;
                const midAngle = index * anglePerSegment + (anglePerSegment / 2);
                const pos = polarToCartesian(center, center, center - 40, midAngle);
                
                return (
                  <motion.line
                    key={`ray-${id}`}
                    x1={pos.x}
                    y1={pos.y}
                    x2={center}
                    y2={center}
                    stroke="white"
                    strokeWidth="4"
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.8 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                );
              })}
            </AnimatePresence>

            {/* Center Hub Background */}
            <circle cx={center} cy={center} r={55} fill="white" className="drop-shadow-md" />
            
            {/* Center Hub Fill Color */}
            <circle cx={center} cy={center} r={45} fill={mixResult ? mixResult.hex : '#f1f5f9'} className="transition-colors duration-700" />
            
            {/* Center Hub Pulse Ring */}
            <AnimatePresence>
              {mixResult && (
                <motion.circle
                  cx={center}
                  cy={center}
                  r={45}
                  fill="transparent"
                  stroke={mixResult.hex}
                  strokeWidth="4"
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </AnimatePresence>
            
          </svg>

          {/* Reset Button (Floating) */}
          {selectedIds.length > 0 && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={handleReset}
              className="absolute -bottom-4 right-2 bg-white rounded-full p-3 shadow-lg border border-gray-100 text-slate-500 hover:text-slate-800 transition-colors z-10"
            >
              <RefreshCw className="w-5 h-5" />
            </motion.button>
          )}
        </div>

        {/* Result Text */}
        <div className="mt-12 w-full px-8 text-center h-24">
          <AnimatePresence mode="wait">
            {mixResult ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center"
              >
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Hasil Campuran</span>
                </div>
                <h2 className="text-3xl font-black" style={{ color: mixResult.hex }}>
                  {mixResult.name}
                </h2>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex items-center justify-center text-slate-300 font-medium"
              >
                Sila pilih 2 warna
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
