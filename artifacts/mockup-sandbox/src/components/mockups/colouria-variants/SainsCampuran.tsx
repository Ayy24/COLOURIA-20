import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, Beaker, RotateCcw } from "lucide-react";

type Tab = "sekunder" | "tertier";

interface ColorDef {
  id: string;
  name: string;
  hex: string;
}

const primerColors: ColorDef[] = [
  { id: "merah", name: "Merah", hex: "#FF2D2D" },
  { id: "biru", name: "Biru", hex: "#1A56FF" },
  { id: "kuning", name: "Kuning", hex: "#FFD700" },
];

const sekunderColors: ColorDef[] = [
  { id: "hijau", name: "Hijau", hex: "#22C55E" },
  { id: "oren", name: "Oren", hex: "#FF8C00" },
  { id: "ungu", name: "Ungu", hex: "#9333EA" },
];

const blends: Record<string, ColorDef> = {
  // Sekunder
  "merah-biru": { id: "ungu", name: "Ungu", hex: "#800080" },
  "merah-kuning": { id: "oren", name: "Oren", hex: "#FFA500" },
  "biru-kuning": { id: "hijau", name: "Hijau", hex: "#008000" },
  // Tertier
  "merah-oren": { id: "merah-jingga", name: "Merah-Jingga", hex: "#FF4500" },
  "merah-ungu": { id: "merah-ungu", name: "Merah-Ungu", hex: "#C71585" },
  "kuning-hijau": { id: "kuning-hijau", name: "Kuning-Hijau", hex: "#9ACD32" },
  "kuning-oren": { id: "kuning-oren", name: "Kuning-Oren", hex: "#FFD700" },
  "biru-hijau": { id: "biru-hijau", name: "Biru-Hijau", hex: "#008B8B" },
  "biru-ungu": { id: "biru-ungu", name: "Biru-Ungu", hex: "#4B0082" },
};

function getMixResult(c1: string, c2: string): ColorDef | null {
  const key1 = `${c1}-${c2}`;
  const key2 = `${c2}-${c1}`;
  return blends[key1] || blends[key2] || null;
}

export function SainsCampuran() {
  const [tab, setTab] = useState<Tab>("sekunder");
  const [selected, setSelected] = useState<ColorDef[]>([]);
  const [isMixing, setIsMixing] = useState(false);
  const [result, setResult] = useState<ColorDef | null>(null);

  const availableColors = tab === "sekunder" ? primerColors : [...primerColors, ...sekunderColors];

  const handleSelect = (color: ColorDef) => {
    if (selected.length < 2 && !selected.find((c) => c.id === color.id)) {
      const newSelected = [...selected, color];
      setSelected(newSelected);
      
      if (newSelected.length === 2) {
        setIsMixing(true);
        setTimeout(() => {
          setResult(getMixResult(newSelected[0].id, newSelected[1].id));
          setIsMixing(false);
        }, 1500);
      }
    }
  };

  const handleReset = () => {
    setSelected([]);
    setResult(null);
    setIsMixing(false);
  };

  const handleTabChange = (t: Tab) => {
    setTab(t);
    handleReset();
  };

  return (
    <div 
      className="flex flex-col w-[390px] h-[100dvh] mx-auto overflow-hidden relative font-sans"
      style={{ 
        backgroundColor: "#0d1b2a",
        fontFamily: "'Space Grotesk', 'Orbitron', sans-serif" 
      }}
    >
      {/* Header / Tabs */}
      <div className="flex flex-col items-center justify-center p-6 border-b border-white/10 z-10 bg-[#0d1b2a]/80 backdrop-blur-md">
        <h1 className="text-2xl font-bold text-white mb-4 tracking-wider flex items-center gap-2">
          <Beaker className="w-6 h-6 text-cyan-400" />
          MAKMAL SAINS
        </h1>
        <div className="flex p-1 bg-white/5 rounded-full border border-white/10 w-full relative">
          <div 
            className="absolute inset-y-1 bg-cyan-500/20 rounded-full transition-all duration-300 ease-out border border-cyan-500/50"
            style={{ 
              width: "calc(50% - 4px)", 
              left: tab === "sekunder" ? "4px" : "calc(50%)" 
            }}
          />
          <button
            onClick={() => handleTabChange("sekunder")}
            className={`flex-1 py-2 text-sm font-medium z-10 transition-colors ${
              tab === "sekunder" ? "text-cyan-300" : "text-white/50 hover:text-white/80"
            }`}
          >
            Sekunder
          </button>
          <button
            onClick={() => handleTabChange("tertier")}
            className={`flex-1 py-2 text-sm font-medium z-10 transition-colors ${
              tab === "tertier" ? "text-cyan-300" : "text-white/50 hover:text-white/80"
            }`}
          >
            Tertier
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-6 overflow-y-auto overflow-x-hidden relative">
        {/* Background Grid/Glow */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: "linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          opacity: 0.2
        }}></div>

        {/* Selection Area - Test Tubes */}
        <div className="flex flex-wrap justify-center gap-4 mb-8 z-10">
          {availableColors.map((color) => {
            const isSelected = selected.find(c => c.id === color.id);
            const selectedIndex = selected.findIndex(c => c.id === color.id);
            
            return (
              <motion.button
                key={color.id}
                onClick={() => handleSelect(color)}
                disabled={selected.length >= 2 && !isSelected}
                className="relative flex flex-col items-center group"
                animate={
                  isSelected 
                    ? { y: -10, rotate: selectedIndex === 0 ? 15 : -15, scale: 1.1 } 
                    : { y: 0, rotate: 0, scale: 1 }
                }
                whileHover={{ scale: isSelected ? 1.1 : 1.05 }}
              >
                {/* Test Tube Body */}
                <div 
                  className={`w-10 h-24 rounded-b-full border-2 border-t-0 bg-black/40 overflow-hidden relative transition-colors duration-300 ${
                    isSelected ? "border-white/80" : "border-white/20 group-hover:border-white/40"
                  }`}
                  style={{
                    boxShadow: isSelected ? `0 0 15px ${color.hex}40, inset 0 0 10px ${color.hex}20` : 'none'
                  }}
                >
                  {/* Tube Rim */}
                  <div className={`absolute top-0 left-[-2px] right-[-2px] h-1.5 rounded-full border-2 ${isSelected ? "border-white/80 bg-white/20" : "border-white/20 bg-white/5"}`} />
                  
                  {/* Liquid */}
                  <motion.div 
                    className="absolute bottom-0 left-0 right-0 w-full origin-bottom"
                    initial={{ height: "60%" }}
                    animate={{ 
                      height: isSelected ? (isMixing ? "0%" : "60%") : "60%",
                      opacity: isSelected && isMixing ? 0 : 1
                    }}
                    transition={{ duration: isMixing ? 1 : 0.3 }}
                    style={{ 
                      backgroundColor: color.hex,
                      boxShadow: `0 0 15px ${color.hex}, inset 0 2px 5px rgba(255,255,255,0.5)`
                    }}
                  >
                    {/* Liquid bubbles */}
                    <div className="absolute top-0 left-0 right-0 h-2 bg-white/20 rounded-full blur-[1px]"></div>
                  </motion.div>
                </div>
                
                {/* Label */}
                <div className={`mt-3 text-xs font-mono px-2 py-1 rounded border backdrop-blur-sm transition-all duration-300 ${
                  isSelected 
                    ? "bg-white/10 text-white border-white/30" 
                    : "bg-black/50 text-white/50 border-white/10"
                }`}>
                  {color.name}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Central Beaker Area */}
        <div className="flex-1 flex flex-col items-center justify-center relative z-10 mt-4">
          <div className="relative flex items-center justify-center mb-6">
            {/* Beaker Shape */}
            <div className="relative w-40 h-48 flex items-end justify-center">
              <svg viewBox="0 0 100 120" className="absolute inset-0 w-full h-full drop-shadow-2xl">
                <path 
                  d="M35,0 L65,0 L65,30 L85,90 A15,15 0 0,1 70,110 L30,110 A15,15 0 0,1 15,90 L35,30 Z" 
                  fill="rgba(0,0,0,0.4)" 
                  stroke="rgba(255,255,255,0.3)" 
                  strokeWidth="2" 
                />
                <path 
                  d="M30,5 L70,5" 
                  stroke="rgba(255,255,255,0.5)" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                />
              </svg>

              {/* Mixed Liquid Area */}
              <div 
                className="absolute bottom-[8px] w-[80%] h-[60%] rounded-b-[20px] rounded-t-[50%] overflow-hidden"
                style={{
                  clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0% 100%)'
                }}
              >
                <AnimatePresence>
                  {selected.length > 0 && (
                    <motion.div
                      className="absolute inset-0 origin-bottom"
                      initial={{ scaleY: 0, opacity: 0 }}
                      animate={{ 
                        scaleY: isMixing ? [0, 1.2, 1] : result ? 1 : 0.5,
                        opacity: 1 
                      }}
                      exit={{ scaleY: 0, opacity: 0 }}
                      transition={{ duration: 1 }}
                    >
                      {/* Swirling Background */}
                      <motion.div 
                        className="absolute inset-[-50%] w-[200%] h-[200%]"
                        animate={{ rotate: isMixing ? 360 : 0 }}
                        transition={{ 
                          repeat: isMixing ? Infinity : 0, 
                          duration: 1, 
                          ease: "linear" 
                        }}
                        style={{
                          background: result 
                            ? `radial-gradient(circle, ${result.hex} 0%, ${result.hex}aa 50%, transparent 100%)` 
                            : selected.length === 2
                              ? `conic-gradient(from 0deg, ${selected[0].hex}, ${selected[1].hex}, ${selected[0].hex})`
                              : `radial-gradient(circle, ${selected[0].hex} 0%, ${selected[0].hex}aa 50%, transparent 100%)`,
                          filter: "blur(10px)"
                        }}
                      />
                      
                      {/* Solid color overlay when done */}
                      {result && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.5 }}
                          className="absolute inset-0 mix-blend-screen"
                          style={{ backgroundColor: result.hex }}
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Beaker Glow */}
              {result && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: `0 0 50px ${result.hex}80`,
                    borderRadius: '50%'
                  }}
                />
              )}
            </div>
          </div>

          {/* Results Area */}
          <div className="h-24 w-full flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center bg-black/40 border border-white/10 p-4 rounded-xl backdrop-blur-md w-full max-w-[300px]"
                  style={{
                    boxShadow: `0 4px 20px ${result.hex}20`,
                    borderColor: `${result.hex}50`
                  }}
                >
                  <div className="flex items-center gap-2 mb-2 opacity-70">
                    <FlaskConical className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-widest text-white/80 font-mono">Penemuan Eksperimen</span>
                  </div>
                  <div className="text-lg font-bold text-white tracking-wide flex items-center flex-wrap justify-center gap-x-2">
                    <span style={{ color: selected[0].hex }} className="drop-shadow-md">{selected[0].name}</span>
                    <span className="text-white/50 text-sm">+</span>
                    <span style={{ color: selected[1].hex }} className="drop-shadow-md">{selected[1].name}</span>
                    <span className="text-white/50 text-sm mx-1">=</span>
                    <span style={{ color: result.hex }} className="text-xl drop-shadow-[0_0_8px_currentColor] uppercase">
                      {result.name}
                    </span>
                  </div>
                </motion.div>
              ) : selected.length > 0 ? (
                <motion.div
                  key="mixing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-white/60 font-mono text-sm uppercase tracking-widest flex items-center gap-2"
                >
                  {isMixing ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }} 
                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </motion.div>
                      Sedang mencampur...
                    </>
                  ) : (
                    "Pilih satu warna lagi..."
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-white/40 font-mono text-sm border border-white/10 border-dashed rounded-lg px-6 py-3 bg-white/5"
                >
                  Pilih 2 bahan kimia untuk dicampur
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Reset Button */}
          {selected.length > 0 && !isMixing && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={handleReset}
              className="mt-6 flex items-center gap-2 px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/20 font-mono text-sm tracking-wider"
            >
              <RotateCcw className="w-4 h-4" />
              Bilas Makmal
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}

export default SainsCampuran;
