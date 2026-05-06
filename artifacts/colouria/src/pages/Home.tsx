import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCcw, Palette } from "lucide-react";

const RAINBOW = ["#FF2D2D", "#FF8C00", "#FFD700", "#22C55E", "#1A56FF", "#9333EA", "#FF2D2D", "#FF8C00"];

function seededRandom(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function BackgroundAnimations() {
  const particles = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    id: i,
    color: RAINBOW[i % RAINBOW.length],
    size: 4 + seededRandom(i * 3) * 10,
    x: seededRandom(i * 7) * 100,
    duration: 8 + seededRandom(i * 11) * 14,
    delay: seededRandom(i * 5) * 10,
    drift: (seededRandom(i * 13) - 0.5) * 120,
    startY: 60 + seededRandom(i * 17) * 40,
  })), []);

  const rings = useMemo(() => Array.from({ length: 7 }, (_, i) => ({
    id: i,
    color: RAINBOW[i % RAINBOW.length],
    size: 60 + seededRandom(i * 9) * 120,
    x: 5 + seededRandom(i * 3) * 90,
    y: 10 + seededRandom(i * 7) * 80,
    duration: 4 + seededRandom(i * 13) * 6,
    delay: seededRandom(i * 11) * 5,
  })), []);

  const stars = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: seededRandom(i * 19) * 100,
    y: seededRandom(i * 23) * 100,
    duration: 3 + seededRandom(i * 7) * 5,
    delay: seededRandom(i * 11) * 8,
  })), []);

  const meteors = useMemo(() => Array.from({ length: 5 }, (_, i) => ({
    id: i,
    color: RAINBOW[i % RAINBOW.length],
    startX: 10 + seededRandom(i * 29) * 70,
    duration: 2.5 + seededRandom(i * 17) * 2,
    delay: 2 + seededRandom(i * 13) * 12,
  })), []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Floating rising particles */}
      {particles.map((p) => (
        <motion.div
          key={`p-${p.id}`}
          className="absolute rounded-full"
          style={{
            width: p.size, height: p.size,
            left: `${p.x}%`,
            bottom: `-${p.size}px`,
            backgroundColor: p.color,
            filter: "blur(1px)",
            boxShadow: `0 0 ${p.size * 2}px ${p.color}88`,
          }}
          animate={{
            y: [`0px`, `-${window.innerHeight * 1.2}px`],
            x: [`0px`, `${p.drift}px`],
            opacity: [0, 0.7, 0.7, 0],
            scale: [0.5, 1, 1, 0.3],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Pulsing glow rings */}
      {rings.map((r) => (
        <motion.div
          key={`r-${r.id}`}
          className="absolute rounded-full border"
          style={{
            width: r.size, height: r.size,
            left: `${r.x}%`,
            top: `${r.y}%`,
            borderColor: `${r.color}30`,
            borderWidth: 1,
            transform: "translate(-50%, -50%)",
          }}
          animate={{
            scale: [1, 1.6, 1],
            opacity: [0.08, 0.25, 0.08],
          }}
          transition={{
            duration: r.duration,
            delay: r.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Twinkling stars */}
      {stars.map((s) => (
        <motion.div
          key={`s-${s.id}`}
          className="absolute"
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
          animate={{ opacity: [0, 0.8, 0], scale: [0.5, 1.2, 0.5] }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-1 h-1 rounded-full bg-white" style={{ boxShadow: "0 0 4px 2px rgba(255,255,255,0.6)" }} />
        </motion.div>
      ))}

      {/* Shooting meteors */}
      {meteors.map((m) => (
        <motion.div
          key={`m-${m.id}`}
          className="absolute"
          style={{ left: `${m.startX}%`, top: "-4px" }}
          animate={{
            x: [0, 200],
            y: [0, 300],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: m.duration,
            delay: m.delay,
            repeat: Infinity,
            repeatDelay: 6 + seededRandom(m.id * 31) * 10,
            ease: "easeIn",
          }}
        >
          <div
            className="h-px rounded-full"
            style={{
              width: 80,
              background: `linear-gradient(90deg, transparent, ${m.color})`,
              transform: "rotate(55deg)",
              transformOrigin: "left center",
              boxShadow: `0 0 6px ${m.color}`,
            }}
          />
        </motion.div>
      ))}

      {/* Aurora wave at the bottom */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(147,51,234,0.06) 40%, rgba(26,86,255,0.1) 70%, rgba(255,45,45,0.07) 100%)",
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Moving aurora band across the middle */}
      <motion.div
        className="absolute left-0 right-0 pointer-events-none"
        style={{
          height: 2,
          top: "35%",
          background: "linear-gradient(90deg, transparent, #FF2D2D44, #FFD70044, #22C55E44, #1A56FF44, #9333EA44, transparent)",
          filter: "blur(8px)",
        }}
        animate={{
          scaleX: [0.8, 1.1, 0.8],
          opacity: [0.3, 0.7, 0.3],
          y: [-20, 20, -20],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

type BaseColor = {
  id: string;
  name: string;
  hex: string;
  type: "primer" | "sekunder";
};

const BASE_COLORS: BaseColor[] = [
  { id: "merah", name: "Merah", hex: "#FF2D2D", type: "primer" },
  { id: "biru", name: "Biru", hex: "#1A56FF", type: "primer" },
  { id: "kuning", name: "Kuning", hex: "#FFD700", type: "primer" },
  { id: "hijau", name: "Hijau", hex: "#22C55E", type: "sekunder" },
  { id: "oren", name: "Oren", hex: "#FF8C00", type: "sekunder" },
  { id: "ungu", name: "Ungu", hex: "#9333EA", type: "sekunder" },
];

const SEKUNDER_BLENDS: Record<string, { hex: string; name: string }> = {
  "biru-merah": { hex: "#800080", name: "Ungu" },
  "merah-biru": { hex: "#800080", name: "Ungu" },
  "kuning-merah": { hex: "#FFA500", name: "Oren" },
  "merah-kuning": { hex: "#FFA500", name: "Oren" },
  "biru-kuning": { hex: "#008000", name: "Hijau" },
  "kuning-biru": { hex: "#008000", name: "Hijau" },
};

const TERTIER_BLENDS: Record<string, { hex: string; name: string }> = {
  "merah-oren": { hex: "#FF4500", name: "Merah-Jingga" },
  "oren-merah": { hex: "#FF4500", name: "Merah-Jingga" },
  "merah-ungu": { hex: "#C71585", name: "Merah-Ungu" },
  "ungu-merah": { hex: "#C71585", name: "Merah-Ungu" },
  "kuning-hijau": { hex: "#9ACD32", name: "Kuning-Hijau" },
  "hijau-kuning": { hex: "#9ACD32", name: "Kuning-Hijau" },
  "kuning-oren": { hex: "#FFD700", name: "Kuning-Oren" },
  "oren-kuning": { hex: "#FFD700", name: "Kuning-Oren" },
  "biru-hijau": { hex: "#008B8B", name: "Biru-Hijau" },
  "hijau-biru": { hex: "#008B8B", name: "Biru-Hijau" },
  "biru-ungu": { hex: "#4B0082", name: "Biru-Ungu" },
  "ungu-biru": { hex: "#4B0082", name: "Biru-Ungu" },
};

function playPopSound() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const times = [0, 0.05, 0.1];
    times.forEach((t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523 + t * 2000, ctx.currentTime + t);
      osc.frequency.exponentialRampToValueAtTime(880 + t * 500, ctx.currentTime + t + 0.08);
      gain.gain.setValueAtTime(0.35, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.2);
    });
  } catch (_) {}
}

const TITLE_LETTERS = [
  { letter: "C", color: "#FF2D2D" },
  { letter: "O", color: "#FF8C00" },
  { letter: "L", color: "#FFD700" },
  { letter: "O", color: "#22C55E" },
  { letter: "U", color: "#1A56FF" },
  { letter: "R", color: "#9333EA" },
  { letter: "I", color: "#FF2D2D" },
  { letter: "A", color: "#FF8C00" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"sekunder" | "tertier">("sekunder");
  const [selected, setSelected] = useState<BaseColor[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [result, setResult] = useState<{ hex: string; name: string; typeDesc: string } | null>(null);
  const [blending, setBlending] = useState(false);

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setShake(true);
    setTimeout(() => setShake(false), 600);
    setTimeout(() => setErrorMsg(null), 2500);
  };

  const triggerBlend = (res: { hex: string; name: string; typeDesc: string }) => {
    setBlending(true);
    playPopSound();
    setTimeout(() => {
      setBlending(false);
      setResult(res);
    }, 700);
  };

  const handleColorClick = (color: BaseColor) => {
    setErrorMsg(null);
    if (selected.find((c) => c.id === color.id)) {
      setSelected(selected.filter((c) => c.id !== color.id));
      setResult(null);
      return;
    }
    const newSel = [...selected, color];
    if (newSel.length > 2) {
      triggerError("Sila pilih 2 warna sahaja!");
      return;
    }
    setSelected(newSel);
    setResult(null);

    if (newSel.length === 2) {
      const key = `${newSel[0].id}-${newSel[1].id}`;
      if (activeTab === "sekunder") {
        const res = SEKUNDER_BLENDS[key];
        if (res) triggerBlend({ ...res, typeDesc: "Warna Sekunder" });
      } else {
        const primers = newSel.filter((c) => c.type === "primer").length;
        const sekunders = newSel.filter((c) => c.type === "sekunder").length;
        if (primers !== 1 || sekunders !== 1) {
          triggerError("Gabungan tidak sah untuk warna tertier!");
          setSelected([]);
          return;
        }
        const res = TERTIER_BLENDS[key];
        if (res) triggerBlend({ ...res, typeDesc: "Warna Tertier" });
        else { triggerError("Gabungan tidak sah untuk warna tertier!"); setSelected([]); }
      }
    }
  };

  const handleReset = () => {
    setSelected([]);
    setResult(null);
    setErrorMsg(null);
    setBlending(false);
  };

  const handleTabChange = (tab: "sekunder" | "tertier") => {
    setActiveTab(tab);
    handleReset();
  };

  const availableColors =
    activeTab === "sekunder" ? BASE_COLORS.filter((c) => c.type === "primer") : BASE_COLORS;

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center overflow-hidden font-sans select-none"
      style={{ background: "linear-gradient(135deg, #0f0c29 0%, #302b63 45%, #24243e 100%)" }}
    >
      <BackgroundAnimations />

      {/* Animated floating orbs */}
      {[
        { color: "#FF2D2D", size: 320, x: "-10%", y: "-5%", delay: 0 },
        { color: "#FFD700", size: 220, x: "75%", y: "10%", delay: 1.5 },
        { color: "#1A56FF", size: 280, x: "60%", y: "65%", delay: 0.8 },
        { color: "#22C55E", size: 180, x: "5%", y: "70%", delay: 2 },
        { color: "#9333EA", size: 250, x: "30%", y: "80%", delay: 1 },
      ].map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: orb.size, height: orb.size,
            left: orb.x, top: orb.y,
            background: orb.color,
            filter: "blur(90px)",
            opacity: 0.18,
          }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.18, 0.28, 0.18] }}
          transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: orb.delay }}
        />
      ))}

      <div className="relative z-10 w-full max-w-2xl px-4 py-6 flex flex-col items-center gap-6">

        {/* TITLE */}
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
          className="flex flex-col items-center gap-1"
        >
          <div className="flex items-center gap-1">
            {TITLE_LETTERS.map((l, i) => (
              <motion.span
                key={i}
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.07, type: "spring", stiffness: 300 }}
                className="text-5xl sm:text-7xl font-black leading-none drop-shadow-2xl"
                style={{ color: l.color, textShadow: `0 0 30px ${l.color}88, 0 4px 12px rgba(0,0,0,0.4)` }}
              >
                {l.letter}
              </motion.span>
            ))}
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-white/60 text-sm sm:text-base font-semibold tracking-widest uppercase"
          >
            Belajar Warna Dengan Seronok
          </motion.p>
        </motion.div>

        {/* TAB SWITCHER */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="flex w-full max-w-sm rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-md p-1 gap-1"
        >
          {(["sekunder", "tertier"] as const).map((tab) => (
            <button
              key={tab}
              data-testid={`tab-${tab}`}
              onClick={() => handleTabChange(tab)}
              className="relative flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-all duration-300 overflow-hidden"
              style={{ color: activeTab === tab ? "#fff" : "rgba(255,255,255,0.45)" }}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="tabBg"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "linear-gradient(135deg, #FF2D2D, #9333EA)" }}
                  transition={{ type: "spring", stiffness: 350, damping: 28 }}
                />
              )}
              <span className="relative z-10">
                {tab === "sekunder" ? "Sekunder" : "Tertier"}
              </span>
            </button>
          ))}
        </motion.div>

        {/* SECTION TITLE */}
        <motion.h2
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-white/90 font-extrabold text-lg sm:text-xl tracking-tight flex items-center gap-2"
        >
          <Palette className="w-5 h-5 text-yellow-300" />
          {activeTab === "sekunder" ? "Campuran Warna Sekunder" : "Campuran Warna Tertier"}
        </motion.h2>

        {/* COLOR BUTTONS */}
        <motion.div layout className="flex flex-wrap justify-center gap-5 sm:gap-6 w-full">
          <AnimatePresence mode="popLayout">
            {availableColors.map((color, index) => {
              const isSelected = selected.some((c) => c.id === color.id);
              return (
                <motion.button
                  key={`${activeTab}-${color.id}`}
                  data-testid={`color-btn-${color.id}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", delay: index * 0.06 }}
                  onClick={() => handleColorClick(color)}
                  className="flex flex-col items-center gap-2 cursor-pointer"
                >
                  <motion.div
                    animate={isSelected ? { scale: 1.15 } : { scale: 1 }}
                    whileHover={{ scale: isSelected ? 1.15 : 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="relative"
                  >
                    {/* Outer glow ring */}
                    {isSelected && (
                      <motion.div
                        className="absolute -inset-2 rounded-full"
                        style={{ background: `radial-gradient(circle, ${color.hex}55, transparent 70%)` }}
                        animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                    )}
                    <div
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all duration-200"
                      style={{
                        backgroundColor: color.hex,
                        boxShadow: isSelected
                          ? `0 0 0 4px white, 0 0 30px ${color.hex}, 0 8px 24px rgba(0,0,0,0.5)`
                          : `0 8px 20px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.3)`,
                      }}
                    >
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-7 h-7 bg-white rounded-full flex items-center justify-center text-sm font-black shadow-lg"
                          style={{ color: color.hex }}
                        >
                          ✓
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                  <span
                    className="font-extrabold text-sm sm:text-base transition-all duration-200"
                    style={{ color: isSelected ? color.hex : "rgba(255,255,255,0.75)", textShadow: isSelected ? `0 0 12px ${color.hex}` : "none" }}
                  >
                    {color.name}
                  </span>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* ERROR MESSAGE */}
        <div className="h-8 flex items-center justify-center">
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                key="err"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={shake
                  ? { opacity: 1, scale: 1, x: [-10, 10, -8, 8, -4, 4, 0] }
                  : { opacity: 1, scale: 1, x: 0 }
                }
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4 }}
                className="px-5 py-2 rounded-full font-bold text-sm text-white"
                style={{ background: "rgba(255,50,50,0.85)", boxShadow: "0 0 20px rgba(255,50,50,0.5)" }}
                data-testid="error-message"
              >
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* BLEND ANIMATION */}
        <AnimatePresence mode="wait">
          {blending && selected.length === 2 && (
            <motion.div
              key="blending"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center"
              style={{
                background: `conic-gradient(${selected[0].hex}, ${selected[1].hex}, ${selected[0].hex})`,
                boxShadow: `0 0 60px ${selected[0].hex}88, 0 0 60px ${selected[1].hex}88`,
              }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 0.7, ease: "easeInOut" }}
                className="w-36 h-36 sm:w-44 sm:h-44 rounded-full"
                style={{ background: `linear-gradient(45deg, ${selected[0].hex}, ${selected[1].hex})` }}
              />
            </motion.div>
          )}

          {/* RESULT */}
          {result && !blending && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.5, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 250, damping: 20 }}
              className="flex flex-col items-center gap-5 w-full"
            >
              {/* Result orb */}
              <div className="relative">
                <motion.div
                  className="absolute inset-0 rounded-full blur-3xl"
                  style={{ backgroundColor: result.hex, opacity: 0.6 }}
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div
                  className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full flex flex-col items-center justify-center"
                  style={{
                    backgroundColor: result.hex,
                    boxShadow: `0 0 0 6px rgba(255,255,255,0.2), 0 0 60px ${result.hex}cc, 0 20px 40px rgba(0,0,0,0.5)`,
                  }}
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  data-testid="result-box"
                >
                  <span className="text-white/80 font-bold text-xs sm:text-sm uppercase tracking-widest">
                    {result.typeDesc}
                  </span>
                  <span className="text-white font-black text-2xl sm:text-3xl text-center leading-tight px-4 drop-shadow-xl">
                    {result.name}
                  </span>
                </motion.div>
              </div>

              {/* Result caption */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="px-6 py-3 rounded-2xl text-center"
                style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.15)" }}
              >
                <p className="font-bold text-base sm:text-lg" data-testid="result-text">
                  <span style={{ color: selected[0].hex, textShadow: `0 0 12px ${selected[0].hex}` }}>
                    {selected[0].name}
                  </span>
                  <span className="text-white/70"> campur </span>
                  <span style={{ color: selected[1].hex, textShadow: `0 0 12px ${selected[1].hex}` }}>
                    {selected[1].name}
                  </span>
                  <span className="text-white/70"> menghasilkan </span>
                  <span style={{ color: result.hex, textShadow: `0 0 12px ${result.hex}` }}>
                    {result.name}
                  </span>
                </p>
              </motion.div>

              {/* Reset button */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                onClick={handleReset}
                data-testid="btn-reset"
                className="flex items-center gap-2 px-6 py-3 rounded-full font-extrabold text-white text-sm sm:text-base transition-all hover:scale-105 active:scale-95"
                style={{ background: "linear-gradient(135deg, #FF2D2D, #9333EA)", boxShadow: "0 4px 20px rgba(147,51,234,0.5)" }}
                whileHover={{ boxShadow: "0 6px 28px rgba(147,51,234,0.7)" }}
                whileTap={{ scale: 0.95 }}
              >
                <RefreshCcw className="w-4 h-4" />
                Mula Semula
              </motion.button>
            </motion.div>
          )}

          {/* EMPTY STATE */}
          {!result && !blending && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-4"
            >
              {/* Mini palette preview */}
              <div className="flex gap-2">
                {[selected[0], selected[1]].map((c, i) => (
                  <motion.div
                    key={i}
                    className="w-12 h-12 rounded-full border-2 border-white/20"
                    style={{ backgroundColor: c ? c.hex : "transparent", opacity: c ? 1 : 0.2 }}
                    animate={c ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                ))}
                {selected.length < 2 && (
                  <div className="flex items-center pl-2">
                    <span className="text-white/40 font-bold text-sm">
                      {selected.length === 0 ? "Pilih 2 warna" : "Pilih 1 lagi"}
                    </span>
                  </div>
                )}
              </div>

              {selected.length > 0 && (
                <button
                  onClick={handleReset}
                  className="text-white/40 text-sm font-semibold hover:text-white/70 transition-colors"
                >
                  Kosongkan pilihan
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
