import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Coins } from "lucide-react";

type ColorDef = { name: string; hex: string };

const PRIMERS: ColorDef[] = [
  { name: "Merah", hex: "#FF2D2D" },
  { name: "Biru", hex: "#1A56FF" },
  { name: "Kuning", hex: "#FFD700" },
];

const SEKUNDERS: ColorDef[] = [
  { name: "Hijau", hex: "#22C55E" },
  { name: "Oren", hex: "#FF8C00" },
  { name: "Ungu", hex: "#9333EA" },
];

const LEVEL_1_CARDS = [...PRIMERS];
const LEVEL_2_CARDS = [...PRIMERS, ...SEKUNDERS];

const BLENDS: Record<string, ColorDef> = {
  // Secondary
  "Merah+Biru": { name: "Ungu", hex: "#800080" },
  "Biru+Merah": { name: "Ungu", hex: "#800080" },
  "Merah+Kuning": { name: "Oren", hex: "#FFA500" },
  "Kuning+Merah": { name: "Oren", hex: "#FFA500" },
  "Biru+Kuning": { name: "Hijau", hex: "#008000" },
  "Kuning+Biru": { name: "Hijau", hex: "#008000" },
  
  // Tertiary
  "Merah+Oren": { name: "Merah-Jingga", hex: "#FF4500" },
  "Oren+Merah": { name: "Merah-Jingga", hex: "#FF4500" },
  "Merah+Ungu": { name: "Merah-Ungu", hex: "#C71585" },
  "Ungu+Merah": { name: "Merah-Ungu", hex: "#C71585" },
  "Kuning+Hijau": { name: "Kuning-Hijau", hex: "#9ACD32" },
  "Hijau+Kuning": { name: "Kuning-Hijau", hex: "#9ACD32" },
  "Kuning+Oren": { name: "Kuning-Oren", hex: "#FFD700" },
  "Oren+Kuning": { name: "Kuning-Oren", hex: "#FFD700" },
  "Biru+Hijau": { name: "Biru-Hijau", hex: "#008B8B" },
  "Hijau+Biru": { name: "Biru-Hijau", hex: "#008B8B" },
  "Biru+Ungu": { name: "Biru-Ungu", hex: "#4B0082" },
  "Ungu+Biru": { name: "Biru-Ungu", hex: "#4B0082" },
};

export function PermainanKad() {
  const [level, setLevel] = useState<1 | 2>(1);
  const [selectedCards, setSelectedCards] = useState<number[]>([]); // indices
  const [result, setResult] = useState<{ c1: ColorDef; c2: ColorDef; res: ColorDef | null } | null>(null);
  const [merging, setMerging] = useState(false);
  const [discovered, setDiscovered] = useState(0);

  const cards = level === 1 ? LEVEL_1_CARDS : LEVEL_2_CARDS;

  const handleCardClick = (index: number) => {
    if (merging || result) return;
    if (selectedCards.includes(index)) {
      setSelectedCards(prev => prev.filter(i => i !== index));
      return;
    }
    if (selectedCards.length < 2) {
      const newSelected = [...selectedCards, index];
      setSelectedCards(newSelected);
      
      if (newSelected.length === 2) {
        processMerge(newSelected);
      }
    }
  };

  const processMerge = (indices: number[]) => {
    setMerging(true);
    const c1 = cards[indices[0]];
    const c2 = cards[indices[1]];
    const key = `${c1.name}+${c2.name}`;
    const res = BLENDS[key] || null;

    setTimeout(() => {
      setMerging(false);
      setResult({ c1, c2, res });
      if (res) {
        setDiscovered(d => d + 1);
      }
    }, 1200);
  };

  const resetRound = () => {
    setSelectedCards([]);
    setResult(null);
  };

  return (
    <div 
      className="w-[390px] h-[100dvh] mx-auto overflow-hidden relative flex flex-col font-sans"
      style={{
        background: "radial-gradient(circle at center, #1a5c2e 0%, #0d3618 100%)",
        boxShadow: "inset 0 0 50px rgba(0,0,0,0.5)"
      }}
    >
      {/* Header / Score */}
      <div className="pt-8 pb-4 px-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2 bg-black/30 rounded-full px-4 py-2 border border-white/10">
          <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
          <span className="text-white font-bold text-sm tracking-wide">
            Warna Ditemui: <span className="text-yellow-400">{discovered}</span>
          </span>
        </div>
      </div>

      {/* Level Switcher */}
      <div className="flex justify-center gap-4 px-6 mb-8 z-10">
        <button
          onClick={() => { setLevel(1); resetRound(); }}
          className={`flex-1 py-3 rounded-xl font-black text-sm tracking-widest border-b-4 transition-all ${
            level === 1 
              ? "bg-gradient-to-t from-yellow-600 to-yellow-400 border-yellow-700 text-yellow-950 translate-y-0" 
              : "bg-white/10 border-white/5 text-white/50 hover:bg-white/20"
          }`}
          style={level === 1 ? { boxShadow: "0 4px 15px rgba(250, 204, 21, 0.4)" } : {}}
        >
          <div className="flex items-center justify-center gap-2">
            <Coins className="w-4 h-4" />
            TAHAP 1
          </div>
        </button>
        <button
          onClick={() => { setLevel(2); resetRound(); }}
          className={`flex-1 py-3 rounded-xl font-black text-sm tracking-widest border-b-4 transition-all ${
            level === 2 
              ? "bg-gradient-to-t from-yellow-600 to-yellow-400 border-yellow-700 text-yellow-950 translate-y-0" 
              : "bg-white/10 border-white/5 text-white/50 hover:bg-white/20"
          }`}
          style={level === 2 ? { boxShadow: "0 4px 15px rgba(250, 204, 21, 0.4)" } : {}}
        >
          <div className="flex items-center justify-center gap-2">
            <Coins className="w-4 h-4" />
            TAHAP 2
          </div>
        </button>
      </div>

      {/* Game Board */}
      <div className="flex-1 relative z-10 p-6">
        <div className="grid grid-cols-3 gap-3 gap-y-6 max-w-sm mx-auto h-[300px] items-center">
          {cards.map((color, idx) => {
            const isSelected = selectedCards.includes(idx);
            const isMerging = merging && isSelected;
            
            return (
              <div key={idx} className="relative aspect-[2/3] w-full" style={{ perspective: "1000px" }}>
                <motion.div
                  className="w-full h-full absolute inset-0 rounded-lg cursor-pointer transform-style-3d border-2"
                  style={{ transformStyle: "preserve-3d" }}
                  onClick={() => handleCardClick(idx)}
                  animate={{
                    rotateY: isSelected ? 180 : 0,
                    x: isMerging ? (idx % 3 === 0 ? 50 : idx % 3 === 2 ? -50 : 0) : 0,
                    y: isMerging ? 100 : 0,
                    scale: isMerging ? 0.8 : 1,
                    opacity: isMerging ? 0.5 : 1,
                    borderColor: isSelected ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.2)"
                  }}
                  transition={{ 
                    rotateY: { duration: 0.4 },
                    x: { delay: 0.6, duration: 0.5, ease: "easeInOut" },
                    y: { delay: 0.6, duration: 0.5, ease: "easeInOut" },
                    scale: { delay: 0.6, duration: 0.5 },
                    opacity: { delay: 0.8, duration: 0.4 }
                  }}
                >
                  {/* Card Back */}
                  <div 
                    className="absolute inset-0 w-full h-full rounded-lg backface-hidden flex items-center justify-center overflow-hidden"
                    style={{ 
                      backfaceVisibility: "hidden",
                      background: "repeating-linear-gradient(45deg, #8b0000, #8b0000 10px, #a52a2a 10px, #a52a2a 20px)",
                      boxShadow: "inset 0 0 10px rgba(0,0,0,0.5), 0 4px 6px rgba(0,0,0,0.3)"
                    }}
                  >
                    <div className="w-[80%] h-[80%] border-2 border-white/20 rounded-md" />
                  </div>
                  
                  {/* Card Front */}
                  <div 
                    className="absolute inset-0 w-full h-full rounded-lg backface-hidden flex flex-col overflow-hidden"
                    style={{ 
                      backfaceVisibility: "hidden", 
                      transform: "rotateY(180deg)",
                      backgroundColor: "white",
                      boxShadow: "0 4px 6px rgba(0,0,0,0.3)"
                    }}
                  >
                    <div className="flex-1" style={{ backgroundColor: color.hex }} />
                    <div className="h-8 bg-white flex items-center justify-center">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">{color.name}</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Result Overlay */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-6 backdrop-blur-sm"
          >
            {result.res ? (
              <motion.div
                initial={{ y: 100, scale: 0.5, rotateY: 180 }}
                animate={{ y: 0, scale: 1, rotateY: 0 }}
                className="w-48 aspect-[2/3] rounded-2xl border-4 border-yellow-400 bg-white flex flex-col overflow-hidden shadow-[0_0_50px_rgba(250,204,21,0.5)]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="flex-1 relative" style={{ backgroundColor: result.res.hex }}>
                  {/* Sparkles */}
                  <motion.div 
                    animate={{ rotate: 360 }} 
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 opacity-30"
                    style={{
                      backgroundImage: "radial-gradient(circle, white 2px, transparent 2px)",
                      backgroundSize: "20px 20px"
                    }}
                  />
                </div>
                <div className="h-16 bg-white flex flex-col items-center justify-center px-2 text-center border-t-2 border-yellow-400/20">
                  <span className="text-sm font-black text-gray-800">{result.res.name}</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-48 aspect-[2/3] rounded-2xl border-4 border-gray-600 bg-gray-800 flex flex-col items-center justify-center p-4"
              >
                <span className="text-4xl mb-4">❌</span>
                <span className="text-white font-bold text-center">Tiada Campuran</span>
              </motion.div>
            )}

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8 text-center"
            >
              <h2 className="text-2xl font-black text-white mb-2 drop-shadow-md">
                {result.res ? "TAHNIAH!" : "CUBA LAGI!"}
              </h2>
              <p className="text-lg text-white/90 font-medium">
                {result.c1.name} + {result.c2.name} = {result.res ? result.res.name : "?"}
              </p>
            </motion.div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              onClick={resetRound}
              className="mt-12 bg-white text-green-900 font-bold px-8 py-3 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform"
            >
              Main Semula
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
