import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCcw, Brush } from "lucide-react";

// Types
type ColorData = {
  id: string;
  name: string;
  hex: string;
};

type MixResult = {
  colors: [string, string];
  resultName: string;
  resultHex: string;
};

// Data
const primerColors: ColorData[] = [
  { id: "merah", name: "Merah", hex: "#FF2D2D" },
  { id: "biru", name: "Biru", hex: "#1A56FF" },
  { id: "kuning", name: "Kuning", hex: "#FFD700" },
];

const sekunderColors: ColorData[] = [
  { id: "hijau", name: "Hijau", hex: "#22C55E" },
  { id: "oren", name: "Oren", hex: "#FF8C00" },
  { id: "ungu", name: "Ungu", hex: "#9333EA" },
];

const secondaryBlends: MixResult[] = [
  { colors: ["merah", "biru"], resultName: "Ungu", resultHex: "#800080" },
  { colors: ["merah", "kuning"], resultName: "Oren", resultHex: "#FFA500" },
  { colors: ["biru", "kuning"], resultName: "Hijau", resultHex: "#008000" },
];

const tertiaryBlends: MixResult[] = [
  { colors: ["merah", "oren"], resultName: "Merah-Jingga", resultHex: "#FF4500" },
  { colors: ["merah", "ungu"], resultName: "Merah-Ungu", resultHex: "#C71585" },
  { colors: ["kuning", "hijau"], resultName: "Kuning-Hijau", resultHex: "#9ACD32" },
  { colors: ["kuning", "oren"], resultName: "Kuning-Oren", resultHex: "#FFD700" },
  { colors: ["biru", "hijau"], resultName: "Biru-Hijau", resultHex: "#008B8B" },
  { colors: ["biru", "ungu"], resultName: "Biru-Ungu", resultHex: "#4B0082" },
];

// Helper to get matching blend
const getBlend = (c1: string, c2: string, mode: "sekunder" | "tertier"): MixResult | null => {
  const blends = mode === "sekunder" ? secondaryBlends : tertiaryBlends;
  return blends.find(b => 
    (b.colors[0] === c1 && b.colors[1] === c2) || 
    (b.colors[0] === c2 && b.colors[1] === c1)
  ) || null;
};

// Blob shape paths for variety
const blobShapes = [
  "60% 40% 70% 30% / 40% 50% 60% 50%",
  "40% 60% 30% 70% / 50% 40% 50% 60%",
  "50% 50% 60% 40% / 40% 60% 50% 50%",
  "30% 70% 40% 60% / 60% 40% 50% 50%",
  "70% 30% 50% 50% / 50% 50% 40% 60%",
  "45% 55% 55% 45% / 55% 45% 45% 55%"
];

export function KanvasSeni() {
  const [tab, setTab] = useState<"sekunder" | "tertier">("sekunder");
  const [selected, setSelected] = useState<string[]>([]);
  const [mixResult, setMixResult] = useState<MixResult | null>(null);

  // When tab changes, reset selection
  useEffect(() => {
    setSelected([]);
    setMixResult(null);
  }, [tab]);

  // When 2 colors are selected, calculate result
  useEffect(() => {
    if (selected.length === 2) {
      const result = getBlend(selected[0], selected[1], tab);
      if (result) {
        setMixResult(result);
      }
    } else {
      setMixResult(null);
    }
  }, [selected, tab]);

  const handleColorClick = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(c => c !== id));
    } else if (selected.length < 2) {
      setSelected([...selected, id]);
    }
  };

  const reset = () => {
    setSelected([]);
    setMixResult(null);
  };

  const getOptions = () => {
    if (tab === "sekunder") {
      return primerColors;
    } else {
      return [...primerColors, ...sekunderColors];
    }
  };

  const options = getOptions();

  return (
    <div 
      className="w-[390px] min-h-[100dvh] mx-auto overflow-hidden relative shadow-2xl"
      style={{
        backgroundColor: "#f5f0e8", // Warm cream/kraft paper
        fontFamily: "'Caveat', 'Patrick Hand', cursive, sans-serif",
        backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22 opacity=%220.05%22/%3E%3C/svg%3E')"
      }}
    >
      {/* Import Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap');
        
        .title-font { font-family: 'Playfair Display', serif; }
        
        .blob-shadow {
          filter: drop-shadow(0 10px 8px rgb(0 0 0 / 0.1));
        }
        
        .brushstroke {
          clip-path: polygon(5% 0, 95% 5%, 100% 95%, 0% 100%);
        }
      `}</style>

      {/* Header */}
      <header className="pt-10 pb-6 px-6 text-center">
        <h1 className="title-font text-5xl font-black tracking-wider text-neutral-800"
            style={{ 
              textShadow: "2px 2px 0px rgba(0,0,0,0.1), -1px -1px 0px rgba(255,255,255,0.5)",
              transform: "rotate(-2deg)"
            }}>
          COLOURIA
        </h1>
        <p className="text-xl text-neutral-600 mt-2 font-bold" style={{ transform: "rotate(1deg)" }}>
          Studio Seni Kita
        </p>
      </header>

      {/* Tab Switcher - Pinned Paper Labels */}
      <div className="flex justify-center gap-6 px-6 mb-8 relative z-10">
        {(["sekunder", "tertier"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="relative"
          >
            {/* Pin head */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-red-800 shadow-sm z-20" 
                 style={{ boxShadow: "inset -1px -1px 2px rgba(0,0,0,0.5), 1px 2px 2px rgba(0,0,0,0.2)" }} />
                 
            {/* Pin body */}
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-neutral-400 z-10" />

            <motion.div
              animate={{ 
                rotate: tab === t ? (t === "sekunder" ? -3 : 3) : (t === "sekunder" ? -1 : 1),
                y: tab === t ? 0 : 5
              }}
              className={`
                px-6 py-2 bg-[#fffcf5] border border-neutral-300 shadow-md
                text-2xl font-bold transition-colors
                ${tab === t ? "text-neutral-900" : "text-neutral-400"}
              `}
              style={{
                borderRadius: "2px 4px 3px 2px",
              }}
            >
              {t === "sekunder" ? "Sekunder" : "Tertier"}
            </motion.div>
          </button>
        ))}
      </div>

      {/* Canvas Area / Result */}
      <div className="px-6 mb-10 h-[220px] relative flex flex-col items-center justify-center">
        {/* Easel/Canvas background */}
        <div className="absolute inset-0 bg-[#fffdfa] shadow-inner border border-neutral-200 mx-4" 
             style={{ borderRadius: "2px 8px 3px 5px", transform: "rotate(1deg)" }}>
          <div className="absolute inset-2 border border-dashed border-neutral-300 opacity-50" />
        </div>

        <AnimatePresence mode="wait">
          {!mixResult ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 text-center px-8"
            >
              <Brush className="w-12 h-12 text-neutral-300 mx-auto mb-3" style={{ transform: "rotate(-15deg)" }} />
              <p className="text-3xl text-neutral-400 font-bold leading-tight">
                Pilih 2 warna<br/>untuk melukis!
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ scale: 0.8, opacity: 0, rotate: -5 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              className="relative z-10 w-full h-full flex flex-col items-center justify-center"
            >
              {/* Brushstroke background */}
              <motion.div 
                initial={{ width: "0%" }}
                animate={{ width: "110%" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="absolute h-24 brushstroke shadow-lg"
                style={{ 
                  backgroundColor: mixResult.resultHex,
                  transform: "rotate(-8deg)"
                }}
              />
              
              {/* Text over brushstroke */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="relative z-20 text-center"
              >
                <div className="text-white text-5xl font-bold tracking-wide drop-shadow-md" style={{ transform: "rotate(-8deg)" }}>
                  {mixResult.resultName}
                </div>
                
                {/* Equation label below */}
                <div className="mt-8 inline-block bg-[#fffcf5] px-4 py-1 border border-neutral-300 shadow-sm"
                     style={{ transform: "rotate(2deg)" }}>
                  <span className="text-2xl font-bold text-neutral-700">
                    {options.find(o => o.id === mixResult.colors[0])?.name} + {options.find(o => o.id === mixResult.colors[1])?.name}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Palette Area */}
      <div className="px-6 pb-24">
        <div className="relative">
          {/* Wooden Palette shape hint */}
          <div className="absolute inset-0 bg-[#d4a373] opacity-10 rounded-full blur-2xl" />
          
          <div className="relative z-10 flex flex-wrap justify-center gap-6">
            {options.map((color, index) => {
              const isSelected = selected.includes(color.id);
              const isDisabled = selected.length >= 2 && !isSelected;
              
              // Use a deterministic shape for each color
              const blobRadius = blobShapes[index % blobShapes.length];
              
              return (
                <div key={color.id} className="flex flex-col items-center">
                  <motion.button
                    whileHover={{ scale: isDisabled ? 1 : 1.05 }}
                    whileTap={{ scale: isDisabled ? 1 : 0.95 }}
                    onClick={() => handleColorClick(color.id)}
                    disabled={isDisabled}
                    className={`
                      relative w-20 h-20 mb-2 blob-shadow transition-opacity duration-300
                      ${isDisabled ? 'opacity-40 grayscale-[0.3]' : 'opacity-100'}
                    `}
                  >
                    {/* The paint blob */}
                    <div 
                      className="absolute inset-0 transition-transform duration-300"
                      style={{ 
                        backgroundColor: color.hex,
                        borderRadius: blobRadius,
                        transform: isSelected ? "scale(0.9)" : "scale(1)",
                        boxShadow: isSelected ? "inset 0 0 10px rgba(0,0,0,0.3)" : "none"
                      }}
                    >
                      {/* Highlight reflection */}
                      <div className="absolute top-2 left-3 w-4 h-4 bg-white opacity-30 rounded-full blur-[2px]" />
                    </div>
                    
                    {/* Selection ring (painted style) */}
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="absolute -inset-2 border-4 border-neutral-800 opacity-80"
                          style={{ 
                            borderRadius: blobShapes[(index + 1) % blobShapes.length],
                            borderStyle: "dashed" 
                          }}
                        />
                      )}
                    </AnimatePresence>
                  </motion.button>
                  
                  {/* Label */}
                  <span className="text-xl font-bold text-neutral-700"
                        style={{ transform: `rotate(${index % 2 === 0 ? 3 : -3}deg)` }}>
                    {color.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reset button - looks like a rag/sponge */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.button
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            onClick={reset}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 
                       bg-neutral-800 text-[#f5f0e8] px-8 py-4
                       flex items-center gap-3 shadow-xl hover:bg-neutral-700 transition-colors"
            style={{ borderRadius: "10px 40px 10px 40px", transform: "rotate(-2deg)" }}
          >
            <RefreshCcw className="w-6 h-6" />
            <span className="text-2xl font-bold">Cuci Berus</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export default KanvasSeni;
