import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type BaseColor = {
  id: string;
  name: string;
  hex: string;
  type: "primer" | "sekunder";
};

const BASE_COLORS: BaseColor[] = [
  { id: "merah", name: "Merah", hex: "#FF0000", type: "primer" },
  { id: "biru", name: "Biru", hex: "#0000FF", type: "primer" },
  { id: "kuning", name: "Kuning", hex: "#FFFF00", type: "primer" },
  { id: "hijau", name: "Hijau", hex: "#008000", type: "sekunder" },
  { id: "oren", name: "Oren", hex: "#FFA500", type: "sekunder" },
  { id: "ungu", name: "Ungu", hex: "#800080", type: "sekunder" },
];

const SEKUNDER_BLENDS: Record<string, { hex: string; name: string }> = {
  "merah-biru": { hex: "#800080", name: "Ungu" },
  "merah-kuning": { hex: "#FFA500", name: "Oren" },
  "biru-kuning": { hex: "#008000", name: "Hijau" },
};

const TERTIER_BLENDS: Record<string, { hex: string; name: string }> = {
  "merah-oren": { hex: "#FF4500", name: "Merah-Jingga" },
  "merah-ungu": { hex: "#C71585", name: "Merah-Ungu" },
  "kuning-hijau": { hex: "#9ACD32", name: "Kuning-Hijau" },
  "kuning-oren": { hex: "#FFD700", name: "Kuning-Oren" },
  "biru-hijau": { hex: "#008B8B", name: "Biru-Hijau" },
  "biru-ungu": { hex: "#4B0082", name: "Biru-Ungu" },
};

function getBlendKey(c1: string, c2: string) {
  return [c1, c2].sort().join("-");
}

function playPopSound() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1); // Slide up to A5
    
    gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    console.error("Audio play failed", e);
  }
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"sekunder" | "tertier">("sekunder");
  const [selected, setSelected] = useState<BaseColor[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [result, setResult] = useState<{ hex: string; name: string; typeDesc: string; text: string } | null>(null);

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleColorClick = (color: BaseColor) => {
    setErrorMsg(null);

    // If already selected, deselect it
    if (selected.find(c => c.id === color.id)) {
      const newSel = selected.filter(c => c.id !== color.id);
      setSelected(newSel);
      setResult(null);
      return;
    }

    const newSel = [...selected, color];

    if (activeTab === "sekunder") {
      if (newSel.length > 2) {
        triggerError("Sila pilih 2 warna sahaja");
        return;
      }
      setSelected(newSel);

      if (newSel.length === 2) {
        const key = getBlendKey(newSel[0].id, newSel[1].id);
        const res = SEKUNDER_BLENDS[key];
        if (res) {
          playPopSound();
          setResult({
            ...res,
            typeDesc: "Warna Sekunder",
            text: `${newSel[0].name} campur ${newSel[1].name} menghasilkan ${res.name} (Warna Sekunder)`
          });
        }
      } else {
        setResult(null);
      }
    } else {
      // Tertier logic
      if (newSel.length > 2) {
        triggerError("Sila pilih 2 warna sahaja");
        return;
      }
      
      if (newSel.length === 2) {
        const primers = newSel.filter(c => c.type === "primer").length;
        const sekunders = newSel.filter(c => c.type === "sekunder").length;
        
        if (primers !== 1 || sekunders !== 1) {
          triggerError("Gabungan tidak sah untuk warna tertier");
          return;
        }

        const key = getBlendKey(newSel[0].id, newSel[1].id);
        const res = TERTIER_BLENDS[key];
        if (res) {
          setSelected(newSel);
          playPopSound();
          setResult({
            ...res,
            typeDesc: "Warna Tertier",
            text: `${newSel[0].name} campur ${newSel[1].name} menghasilkan ${res.name} (Warna Tertier)`
          });
        } else {
          triggerError("Gabungan tidak sah untuk warna tertier");
        }
      } else {
        setSelected(newSel);
        setResult(null);
      }
    }
  };

  const handleReset = () => {
    setSelected([]);
    setResult(null);
    setErrorMsg(null);
  };

  const handleTabChange = (tab: "sekunder" | "tertier") => {
    setActiveTab(tab);
    handleReset();
  };

  const availableColors = activeTab === "sekunder" 
    ? BASE_COLORS.filter(c => c.type === "primer")
    : BASE_COLORS;

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center bg-background p-4 sm:p-8 font-sans overflow-hidden">
      
      {/* Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-3xl flex flex-col items-center mb-8 z-10"
      >
        <h1 className="text-4xl md:text-5xl font-black text-foreground mb-6 tracking-tight text-center">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500">
            COLOURIA
          </span>
        </h1>
        
        {/* Custom Tabs */}
        <div className="flex bg-white/50 p-1.5 rounded-full shadow-sm border border-border/50 backdrop-blur-sm w-full max-w-md relative">
          <button
            data-testid="tab-sekunder"
            onClick={() => handleTabChange("sekunder")}
            className={`flex-1 py-3 px-6 rounded-full text-sm md:text-base font-bold transition-all relative z-10 ${activeTab === 'sekunder' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Campuran Warna Sekunder
          </button>
          <button
            data-testid="tab-tertier"
            onClick={() => handleTabChange("tertier")}
            className={`flex-1 py-3 px-6 rounded-full text-sm md:text-base font-bold transition-all relative z-10 ${activeTab === 'tertier' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Campuran Warna Tertier
          </button>
          
          {/* Active Tab Indicator */}
          <motion.div
            layoutId="activeTabIndicator"
            className="absolute top-1.5 bottom-1.5 w-[calc(50%-0.375rem)] bg-primary rounded-full shadow-md z-0"
            animate={{
              left: activeTab === 'sekunder' ? '0.375rem' : '50%'
            }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          />
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 w-full max-w-4xl flex flex-col items-center justify-start z-10 relative">
        
        {/* Error Message */}
        <div className="h-8 mb-4">
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, x: shake ? [-10, 10, -10, 10, 0] : 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="bg-destructive/10 text-destructive px-4 py-2 rounded-full font-bold text-sm shadow-sm border border-destructive/20"
                data-testid="error-message"
              >
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Color Palette */}
        <motion.div 
          layout
          className="flex flex-wrap justify-center gap-4 sm:gap-8 mb-12 px-4"
        >
          <AnimatePresence mode="popLayout">
            {availableColors.map((color, index) => {
              const isSelected = selected.some(c => c.id === color.id);
              return (
                <motion.button
                  key={`${activeTab}-${color.id}`}
                  data-testid={`color-btn-${color.id}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", delay: index * 0.05 }}
                  onClick={() => handleColorClick(color)}
                  className={`relative flex flex-col items-center justify-center gap-3 transition-transform ${isSelected ? 'scale-110 z-10' : 'hover:scale-105 z-0'}`}
                >
                  <div
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full shadow-lg border-4 transition-all duration-300"
                    style={{
                      backgroundColor: color.hex,
                      borderColor: isSelected ? 'white' : 'transparent',
                      boxShadow: isSelected ? `0 0 0 6px ${color.hex}40, 0 10px 25px -5px rgba(0,0,0,0.2)` : '0 4px 6px -1px rgba(0,0,0,0.1)',
                    }}
                  />
                  <span className={`font-bold text-sm sm:text-base px-3 py-1 rounded-full ${isSelected ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground'}`}>
                    {color.name}
                  </span>
                  
                  {/* Selection Indicator */}
                  {isSelected && (
                    <motion.div
                      layoutId={`indicator-${color.id}`}
                      className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center text-primary font-black border-2 border-primary"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      ✓
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Mix Visualization */}
        <div className="w-full flex-1 flex flex-col items-center justify-start min-h-[300px]">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                className="flex flex-col items-center w-full max-w-2xl"
              >
                {/* The Blend Result Graphic */}
                <div className="relative w-64 h-64 sm:w-80 sm:h-80 mb-8">
                  {/* Glowing background */}
                  <motion.div 
                    className="absolute inset-0 rounded-full blur-3xl opacity-40"
                    style={{ backgroundColor: result.hex }}
                    animate={{ 
                      scale: [1, 1.2, 1],
                      opacity: [0.4, 0.6, 0.4]
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  
                  {/* Main Result Circle */}
                  <motion.div 
                    className="absolute inset-0 rounded-[2rem] sm:rounded-[3rem] shadow-2xl border-8 border-white flex flex-col items-center justify-center text-white overflow-hidden"
                    style={{ 
                      background: `linear-gradient(135deg, ${selected[0].hex}, ${selected[1].hex})`
                    }}
                    animate={{
                      background: `linear-gradient(135deg, ${result.hex}, ${result.hex})`
                    }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                    data-testid="result-box"
                  >
                    {/* Inner texture */}
                    <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMSIvPgo8cGF0aCBkPSJNMCAwbDhfOHptOCAwTDBfOHoiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIvPjwvc3ZnPg==')] pointer-events-none mix-blend-overlay" />
                    
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="relative z-10 flex flex-col items-center drop-shadow-md"
                    >
                      <span className="text-xl sm:text-2xl font-black opacity-90 mb-1">{result.typeDesc}</span>
                      <span className="text-4xl sm:text-5xl font-black tracking-tight">{result.name}</span>
                    </motion.div>
                  </motion.div>
                </div>

                {/* Result Text */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="bg-white/80 backdrop-blur-md px-6 py-4 rounded-2xl shadow-sm border border-border text-center"
                >
                  <p className="text-lg sm:text-xl font-bold text-foreground" data-testid="result-text">
                    <span style={{ color: selected[0].hex }} className="drop-shadow-sm">{selected[0].name}</span>
                    {" campur "}
                    <span style={{ color: selected[1].hex }} className="drop-shadow-sm">{selected[1].name}</span>
                    {" menghasilkan "}
                    <span style={{ color: result.hex }} className="drop-shadow-sm">{result.name}</span>
                  </p>
                </motion.div>
                
                {/* Reset Button (when result shown) */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 }}
                  className="mt-8"
                >
                  <Button 
                    size="lg" 
                    onClick={handleReset}
                    className="rounded-full font-bold px-8 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all"
                    data-testid="btn-reset"
                  >
                    <RefreshCcw className="mr-2 h-5 w-5" />
                    Mula Semula
                  </Button>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-64 opacity-50"
              >
                <div className="w-32 h-32 border-4 border-dashed border-border rounded-full animate-[spin_10s_linear_infinite] opacity-50 mb-6" />
                <p className="text-xl font-bold text-muted-foreground text-center px-4">
                  Pilih 2 warna untuk melihat <br/>hasil campurannya!
                </p>
                
                {/* Reset Button (when no result but something is selected) */}
                {selected.length > 0 && (
                  <Button 
                    variant="outline" 
                    className="mt-8 rounded-full font-bold"
                    onClick={handleReset}
                  >
                    Kosongkan Pilihan
                  </Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
      
      {/* Decorative background elements */}
      <div className="fixed top-[-10%] left-[-5%] w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-5%] w-96 h-96 bg-secondary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed top-[40%] left-[80%] w-48 h-48 bg-accent/10 rounded-full blur-[80px] pointer-events-none" />
    </div>
  );
}
