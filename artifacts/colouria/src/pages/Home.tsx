import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCcw, Palette } from "lucide-react";

/* ─────────────────────────────────────────────────────── types & data ── */

type BaseColor = {
  id: string;
  name: string;
  hex: string;
  type: "primer" | "sekunder";
};

const BASE_COLORS: BaseColor[] = [
  { id: "merah",  name: "Merah",  hex: "#FF2D2D", type: "primer"   },
  { id: "biru",   name: "Biru",   hex: "#1A56FF", type: "primer"   },
  { id: "kuning", name: "Kuning", hex: "#FFD700", type: "primer"   },
  { id: "hijau",  name: "Hijau",  hex: "#22C55E", type: "sekunder" },
  { id: "oren",   name: "Oren",   hex: "#FF8C00", type: "sekunder" },
  { id: "ungu",   name: "Ungu",   hex: "#9333EA", type: "sekunder" },
];

const SEKUNDER_BLENDS: Record<string, { hex: string; name: string }> = {
  "merah-biru":   { hex: "#800080", name: "Ungu"   },
  "biru-merah":   { hex: "#800080", name: "Ungu"   },
  "merah-kuning": { hex: "#FFA500", name: "Oren"   },
  "kuning-merah": { hex: "#FFA500", name: "Oren"   },
  "biru-kuning":  { hex: "#008000", name: "Hijau"  },
  "kuning-biru":  { hex: "#008000", name: "Hijau"  },
};

const TERTIER_BLENDS: Record<string, { hex: string; name: string }> = {
  "merah-oren":   { hex: "#FF4500", name: "Merah-Jingga"  },
  "oren-merah":   { hex: "#FF4500", name: "Merah-Jingga"  },
  "merah-ungu":   { hex: "#C71585", name: "Merah-Ungu"    },
  "ungu-merah":   { hex: "#C71585", name: "Merah-Ungu"    },
  "kuning-hijau": { hex: "#9ACD32", name: "Kuning-Hijau"  },
  "hijau-kuning": { hex: "#9ACD32", name: "Kuning-Hijau"  },
  "kuning-oren":  { hex: "#FFD700", name: "Kuning-Oren"   },
  "oren-kuning":  { hex: "#FFD700", name: "Kuning-Oren"   },
  "biru-hijau":   { hex: "#008B8B", name: "Biru-Hijau"    },
  "hijau-biru":   { hex: "#008B8B", name: "Biru-Hijau"    },
  "biru-ungu":    { hex: "#4B0082", name: "Biru-Ungu"     },
  "ungu-biru":    { hex: "#4B0082", name: "Biru-Ungu"     },
};

const RAINBOW = ["#FF2D2D","#FF8C00","#FFD700","#22C55E","#1A56FF","#9333EA","#FF2D2D","#FF8C00"];
const STIR_THRESHOLD = 420;

/* ─────────────────────────────────────── helpers ── */

function seededRandom(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function hexToRgb(hex: string) {
  const h = hex.replace("#","");
  return {
    r: parseInt(h.slice(0,2),16),
    g: parseInt(h.slice(2,4),16),
    b: parseInt(h.slice(4,6),16),
  };
}

function lerpColor(c1: string, c2: string, t: number): string {
  const a = hexToRgb(c1), b = hexToRgb(c2);
  return `rgb(${Math.round(a.r+(b.r-a.r)*t)},${Math.round(a.g+(b.g-a.g)*t)},${Math.round(a.b+(b.b-a.b)*t)})`;
}

function darken(hex: string, amt = 0.35): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${Math.round(r*(1-amt))},${Math.round(g*(1-amt))},${Math.round(b*(1-amt))})`;
}

function playPopSound() {
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    [0, 0.05, 0.1].forEach(t => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523 + t*2000, ctx.currentTime + t);
      osc.frequency.exponentialRampToValueAtTime(880 + t*500, ctx.currentTime + t + 0.08);
      gain.gain.setValueAtTime(0.35, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.15);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + t); osc.stop(ctx.currentTime + t + 0.2);
    });
  } catch (_) {}
}

/* ─────────────────────────────────────── background ── */

function BackgroundAnimations() {
  const particles = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    id: i, color: RAINBOW[i % RAINBOW.length],
    size: 4 + seededRandom(i*3)*10, x: seededRandom(i*7)*100,
    duration: 8 + seededRandom(i*11)*14, delay: seededRandom(i*5)*10,
    drift: (seededRandom(i*13)-0.5)*120,
  })), []);

  const rings = useMemo(() => Array.from({ length: 7 }, (_, i) => ({
    id: i, color: RAINBOW[i % RAINBOW.length],
    size: 60 + seededRandom(i*9)*120, x: 5 + seededRandom(i*3)*90,
    y: 10 + seededRandom(i*7)*80, duration: 4 + seededRandom(i*13)*6,
    delay: seededRandom(i*11)*5,
  })), []);

  const stars = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    id: i, x: seededRandom(i*19)*100, y: seededRandom(i*23)*100,
    duration: 3 + seededRandom(i*7)*5, delay: seededRandom(i*11)*8,
  })), []);

  const meteors = useMemo(() => Array.from({ length: 5 }, (_, i) => ({
    id: i, color: RAINBOW[i % RAINBOW.length],
    startX: 10 + seededRandom(i*29)*70,
    duration: 2.5 + seededRandom(i*17)*2, delay: 2 + seededRandom(i*13)*12,
  })), []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map(p => (
        <motion.div key={`p-${p.id}`} className="absolute rounded-full"
          style={{ width: p.size, height: p.size, left:`${p.x}%`, bottom:`-${p.size}px`,
            backgroundColor: p.color, filter:"blur(1px)", boxShadow:`0 0 ${p.size*2}px ${p.color}88` }}
          animate={{ y:[`0px`,`-110vh`], x:[`0px`,`${p.drift}px`], opacity:[0,0.7,0.7,0], scale:[0.5,1,1,0.3] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease:"easeInOut" }} />
      ))}
      {rings.map(r => (
        <motion.div key={`r-${r.id}`} className="absolute rounded-full border"
          style={{ width:r.size, height:r.size, left:`${r.x}%`, top:`${r.y}%`,
            borderColor:`${r.color}30`, borderWidth:1, transform:"translate(-50%,-50%)" }}
          animate={{ scale:[1,1.6,1], opacity:[0.08,0.25,0.08] }}
          transition={{ duration:r.duration, delay:r.delay, repeat:Infinity, ease:"easeInOut" }} />
      ))}
      {stars.map(s => (
        <motion.div key={`s-${s.id}`} className="absolute" style={{ left:`${s.x}%`, top:`${s.y}%` }}
          animate={{ opacity:[0,0.8,0], scale:[0.5,1.2,0.5] }}
          transition={{ duration:s.duration, delay:s.delay, repeat:Infinity, ease:"easeInOut" }}>
          <div className="w-1 h-1 rounded-full bg-white" style={{ boxShadow:"0 0 4px 2px rgba(255,255,255,0.6)" }} />
        </motion.div>
      ))}
      {meteors.map(m => (
        <motion.div key={`m-${m.id}`} className="absolute" style={{ left:`${m.startX}%`, top:"-4px" }}
          animate={{ x:[0,200], y:[0,300], opacity:[0,1,1,0] }}
          transition={{ duration:m.duration, delay:m.delay, repeat:Infinity, repeatDelay: 6 + seededRandom(m.id*31)*10, ease:"easeIn" }}>
          <div className="h-px rounded-full" style={{ width:80, background:`linear-gradient(90deg,transparent,${m.color})`,
            transform:"rotate(55deg)", transformOrigin:"left center", boxShadow:`0 0 6px ${m.color}` }} />
        </motion.div>
      ))}
      <motion.div className="absolute bottom-0 left-0 right-0 h-48"
        style={{ background:"linear-gradient(180deg,transparent 0%,rgba(147,51,234,0.06) 40%,rgba(26,86,255,0.1) 70%,rgba(255,45,45,0.07) 100%)" }}
        animate={{ opacity:[0.5,1,0.5] }} transition={{ duration:6, repeat:Infinity, ease:"easeInOut" }} />
      <motion.div className="absolute left-0 right-0" style={{ height:2, top:"35%",
        background:"linear-gradient(90deg,transparent,#FF2D2D44,#FFD70044,#22C55E44,#1A56FF44,#9333EA44,transparent)", filter:"blur(8px)" }}
        animate={{ scaleX:[0.8,1.1,0.8], opacity:[0.3,0.7,0.3], y:[-20,20,-20] }}
        transition={{ duration:8, repeat:Infinity, ease:"easeInOut" }} />
    </div>
  );
}

/* ─────────────────────────────────────── paint tube ── */

const TITLE_LETTERS = [
  { letter:"C", color:"#FF2D2D" }, { letter:"O", color:"#FF8C00" },
  { letter:"L", color:"#FFD700" }, { letter:"O", color:"#22C55E" },
  { letter:"U", color:"#1A56FF" }, { letter:"R", color:"#9333EA" },
  { letter:"I", color:"#FF2D2D" }, { letter:"A", color:"#FF8C00" },
];

function PaintTube({ color, isSelected, onClick, small = false }: {
  color: BaseColor; isSelected: boolean; onClick: () => void; small?: boolean;
}) {
  const w = small ? 44 : 56;
  const h = small ? 108 : 138;
  const dark = darken(color.hex, 0.3);
  const darker = darken(color.hex, 0.5);

  return (
    <motion.button
      data-testid={`color-btn-${color.id}`}
      onClick={onClick}
      className="flex flex-col items-center gap-2 cursor-pointer focus:outline-none"
      animate={isSelected ? { rotate: -18, y: -8 } : { rotate: 0, y: 0 }}
      whileHover={!isSelected ? { rotate: -8, y: -4 } : {}}
      whileTap={{ scale: 0.93 }}
      transition={{ type: "spring", stiffness: 350, damping: 22 }}
    >
      <svg
        width={w} height={h + (isSelected ? 14 : 0)}
        viewBox={`0 0 56 ${138 + (isSelected ? 14 : 0)}`}
        style={{ overflow: "visible", filter: isSelected ? `drop-shadow(0 0 14px ${color.hex}bb)` : "drop-shadow(0 4px 8px rgba(0,0,0,0.4))" }}
      >
        {/* Paint blob oozing from nozzle when selected */}
        {isSelected && (
          <>
            <ellipse cx="28" cy="4" rx="12" ry="10" fill={color.hex} opacity="0.95"/>
            <ellipse cx="28" cy="8" rx="9" ry="7" fill={color.hex}/>
            <circle cx="22" cy="2" r="4" fill={color.hex} opacity="0.7"/>
            <circle cx="34" cy="1" r="3" fill={color.hex} opacity="0.6"/>
          </>
        )}

        {/* Nozzle tip */}
        <rect x="22" y={isSelected ? 14 : 0} width="12" height="9" rx="3" fill="#a0a0a0"/>
        {/* Nozzle shoulder (widens to body) */}
        <path d={`M22,${isSelected?23:9} L10,${isSelected?36:22} L46,${isSelected?36:22} L34,${isSelected?23:9} Z`} fill="#b8b8b8"/>

        {/* Tube body */}
        <rect x="10" y={isSelected?36:22} width="36" height="74" rx="5" fill={color.hex}/>
        {/* Body highlight left */}
        <rect x="12" y={isSelected?38:24} width="9" height="70" rx="4" fill="rgba(255,255,255,0.22)"/>
        {/* Body shadow right */}
        <rect x="37" y={isSelected?36:22} width="7" height="74" rx="4" fill="rgba(0,0,0,0.18)"/>

        {/* Label area */}
        <rect x="14" y={isSelected?58:44} width="28" height="22" rx="3" fill="rgba(0,0,0,0.18)"/>
        <text
          x="28" y={isSelected?73:59}
          textAnchor="middle" fill="white"
          fontSize={small ? "8" : "9"} fontWeight="800"
          fontFamily="Nunito, sans-serif"
          style={{ letterSpacing: "0.3px" }}
        >
          {color.name.toUpperCase()}
        </text>

        {/* Crimped bottom folds */}
        <rect x="10" y={isSelected?108:94} width="36" height="8" rx="2" fill={dark}/>
        <rect x="12" y={isSelected?113:99} width="32" height="5" rx="1" fill={color.hex} opacity="0.4"/>
        <rect x="10" y={isSelected?116:102} width="36" height="6" rx="2" fill={darker}/>
        <rect x="12" y={isSelected?120:106} width="32" height="4" rx="1" fill={dark} opacity="0.6"/>
        <rect x="10" y={isSelected?123:109} width="36" height="5" rx="2" fill={darker}/>
        <rect x="14" y={isSelected?126:112} width="28" height="3" rx="1" fill={dark}/>
      </svg>

      <span
        className="font-extrabold text-xs sm:text-sm transition-all duration-200"
        style={{ color: isSelected ? color.hex : "rgba(255,255,255,0.65)",
          textShadow: isSelected ? `0 0 12px ${color.hex}` : "none" }}
      >
        {color.name}
      </span>
    </motion.button>
  );
}

/* ─────────────────────────────────────── mixing bowl ── */

function MixingBowl({ color1, color2, resultHex, onComplete }: {
  color1: BaseColor; color2: BaseColor; resultHex: string | null; onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const totalDist = useRef(0);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const isDragging = useRef(false);
  const completed = useRef(false);
  const completedCalled = useRef(false);
  const bowlSize = 200;

  /* clear canvas on color change */
  useEffect(() => {
    totalDist.current = 0;
    completed.current = false;
    completedCalled.current = false;
    setProgress(0);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [color1.id, color2.id]);

  const drawStroke = useCallback((fromX: number, fromY: number, toX: number, toY: number, t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const strokeColor = lerpColor(color1.hex, color2.hex, t);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
  }, [color1.hex, color2.hex]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (completed.current) return;
    isDragging.current = true;
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    lastPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !lastPos.current || completed.current) return;
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - lastPos.current.x;
    const dy = y - lastPos.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const t = Math.min(totalDist.current / STIR_THRESHOLD, 1);
    drawStroke(lastPos.current.x, lastPos.current.y, x, y, t);
    lastPos.current = { x, y };
    totalDist.current += dist;
    const newProgress = Math.min(totalDist.current / STIR_THRESHOLD, 1);
    setProgress(newProgress);
    if (newProgress >= 1 && !completedCalled.current) {
      completedCalled.current = true;
      playPopSound();
      setTimeout(() => onComplete(), 500);
    }
  };

  const onPointerUp = () => {
    isDragging.current = false;
    lastPos.current = null;
  };

  /* bowl background gradient based on progress */
  const getBg = () => {
    if (resultHex && progress >= 1) return resultHex;
    const segs = Math.max(2, Math.round(2 + progress * 16));
    const parts: string[] = [];
    for (let i = 0; i < segs; i++) parts.push(i % 2 === 0 ? color1.hex : color2.hex);
    if (progress < 0.04) return `linear-gradient(90deg, ${color1.hex} 50%, ${color2.hex} 50%)`;
    return `conic-gradient(from ${progress * 360}deg, ${parts.join(",")})`;
  };

  const hint =
    progress === 0 ? "Gaul warna di sini!" :
    progress < 0.35 ? "Terus gaul lagi..." :
    progress < 0.7  ? "Warna bercampur..." :
    progress < 0.95 ? "Hampir siap!" :
    "Selesai!";

  const circumference = 2 * Math.PI * (bowlSize / 2 + 6);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="flex flex-col items-center gap-4"
    >
      {/* Bowl label */}
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 rounded-full border-2 border-white/30" style={{ backgroundColor: color1.hex }} />
        <span className="text-white/60 font-bold text-sm tracking-wide">Gaul untuk campurkan</span>
        <div className="w-5 h-5 rounded-full border-2 border-white/30" style={{ backgroundColor: color2.hex }} />
      </div>

      {/* The bowl */}
      <div className="relative flex items-center justify-center" style={{ width: bowlSize + 20, height: bowlSize + 20 }}>
        {/* Progress ring SVG */}
        <svg className="absolute inset-0" width={bowlSize + 20} height={bowlSize + 20}>
          <circle cx={(bowlSize + 20)/2} cy={(bowlSize + 20)/2} r={bowlSize/2 + 6}
            fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={6} />
          <motion.circle
            cx={(bowlSize + 20)/2} cy={(bowlSize + 20)/2} r={bowlSize/2 + 6}
            fill="none" stroke="white" strokeWidth={6} strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform={`rotate(-90 ${(bowlSize+20)/2} ${(bowlSize+20)/2})`}
            style={{ transition: "stroke-dashoffset 0.08s linear" }}
          />
        </svg>

        {/* Bowl surface */}
        <div className="relative rounded-full overflow-hidden" style={{ width: bowlSize, height: bowlSize,
          background: getBg(), transition: progress >= 0.95 ? "background 0.6s ease" : "background 0.15s ease",
          boxShadow: "inset 0 10px 30px rgba(0,0,0,0.35), inset 0 -4px 10px rgba(255,255,255,0.05), 0 8px 30px rgba(0,0,0,0.4)" }}>

          {/* Canvas stir layer */}
          <canvas
            ref={canvasRef}
            width={bowlSize} height={bowlSize}
            className="absolute inset-0 touch-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            style={{ touchAction: "none", cursor: "crosshair" }}
          />

          {/* Rim gloss */}
          <div className="absolute top-2 left-4 right-4 h-6 rounded-full pointer-events-none"
            style={{ background: "rgba(255,255,255,0.12)", filter: "blur(4px)" }} />

          {/* Inner shadow */}
          <div className="absolute inset-0 rounded-full pointer-events-none"
            style={{ boxShadow: "inset 0 0 40px rgba(0,0,0,0.2)" }} />

          {/* Completed overlay */}
          <AnimatePresence>
            {progress >= 1 && resultHex && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm"
                >
                  <span className="text-white text-3xl font-black drop-shadow-xl">✓</span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Hint text */}
      <motion.p
        key={hint}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-bold text-sm"
        style={{ color: progress >= 0.95 ? "#FFD700" : "rgba(255,255,255,0.55)" }}
      >
        {hint}
      </motion.p>
    </motion.div>
  );
}

/* ─────────────────────────────────────── main page ── */

export default function Home() {
  const [activeTab, setActiveTab]     = useState<"sekunder" | "tertier">("sekunder");
  const [selected, setSelected]       = useState<BaseColor[]>([]);
  const [errorMsg, setErrorMsg]       = useState<string | null>(null);
  const [shake, setShake]             = useState(false);
  const [showBowl, setShowBowl]       = useState(false);
  const [result, setResult]           = useState<{ hex: string; name: string; typeDesc: string } | null>(null);
  const [pendingBlend, setPendingBlend] = useState<{ hex: string; name: string; typeDesc: string } | null>(null);

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setShake(true);
    setTimeout(() => setShake(false), 600);
    setTimeout(() => setErrorMsg(null), 2500);
  };

  const handleColorClick = (color: BaseColor) => {
    if (showBowl) return; // lock during mixing
    setErrorMsg(null);

    if (selected.find(c => c.id === color.id)) {
      const next = selected.filter(c => c.id !== color.id);
      setSelected(next);
      setShowBowl(false);
      setResult(null);
      setPendingBlend(null);
      return;
    }

    const newSel = [...selected, color];
    if (newSel.length > 2) { triggerError("Sila pilih 2 warna sahaja!"); return; }
    setSelected(newSel);
    setResult(null);
    setPendingBlend(null);

    if (newSel.length === 2) {
      const key = `${newSel[0].id}-${newSel[1].id}`;
      if (activeTab === "sekunder") {
        const res = SEKUNDER_BLENDS[key];
        if (res) { setPendingBlend({ ...res, typeDesc: "Warna Sekunder" }); setShowBowl(true); }
      } else {
        const primers   = newSel.filter(c => c.type === "primer").length;
        const sekunders = newSel.filter(c => c.type === "sekunder").length;
        if (primers !== 1 || sekunders !== 1) {
          triggerError("Gabungan tidak sah untuk warna tertier!"); setSelected([]); return;
        }
        const res = TERTIER_BLENDS[key];
        if (res) { setPendingBlend({ ...res, typeDesc: "Warna Tertier" }); setShowBowl(true); }
        else { triggerError("Gabungan tidak sah untuk warna tertier!"); setSelected([]); }
      }
    }
  };

  const handleMixComplete = () => {
    if (!pendingBlend) return;
    setResult(pendingBlend);
  };

  const handleReset = () => {
    setSelected([]);
    setResult(null);
    setPendingBlend(null);
    setErrorMsg(null);
    setShowBowl(false);
  };

  const handleTabChange = (tab: "sekunder" | "tertier") => {
    setActiveTab(tab);
    handleReset();
  };

  const availableColors = activeTab === "sekunder"
    ? BASE_COLORS.filter(c => c.type === "primer")
    : BASE_COLORS;

  const small = availableColors.length > 3;

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center overflow-hidden font-sans select-none"
      style={{ background: "linear-gradient(135deg, #0f0c29 0%, #302b63 45%, #24243e 100%)" }}>

      <BackgroundAnimations />

      <div className="relative z-10 w-full max-w-2xl px-4 py-6 flex flex-col items-center gap-5">

        {/* TITLE */}
        <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
          className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1">
            {TITLE_LETTERS.map((l, i) => (
              <motion.span key={i}
                initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.07, type: "spring", stiffness: 300 }}
                className="text-5xl sm:text-7xl font-black leading-none drop-shadow-2xl"
                style={{ color: l.color, textShadow: `0 0 30px ${l.color}88, 0 4px 12px rgba(0,0,0,0.4)` }}>
                {l.letter}
              </motion.span>
            ))}
          </div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
            className="text-white/60 text-sm sm:text-base font-semibold tracking-widest uppercase">
            Belajar Warna Dengan Seronok
          </motion.p>
        </motion.div>

        {/* TAB SWITCHER */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
          className="flex w-full max-w-sm rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-md p-1 gap-1">
          {(["sekunder","tertier"] as const).map(tab => (
            <button key={tab} data-testid={`tab-${tab}`} onClick={() => handleTabChange(tab)}
              className="relative flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-all duration-300 overflow-hidden"
              style={{ color: activeTab === tab ? "#fff" : "rgba(255,255,255,0.45)" }}>
              {activeTab === tab && (
                <motion.div layoutId="tabBg" className="absolute inset-0 rounded-xl"
                  style={{ background: "linear-gradient(135deg,#FF2D2D,#9333EA)" }}
                  transition={{ type: "spring", stiffness: 350, damping: 28 }} />
              )}
              <span className="relative z-10">{tab === "sekunder" ? "Sekunder" : "Tertier"}</span>
            </button>
          ))}
        </motion.div>

        {/* SECTION TITLE */}
        <motion.h2 key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="text-white/90 font-extrabold text-lg sm:text-xl tracking-tight flex items-center gap-2">
          <Palette className="w-5 h-5 text-yellow-300" />
          {activeTab === "sekunder" ? "Campuran Warna Sekunder" : "Campuran Warna Tertier"}
        </motion.h2>

        {/* PAINT TUBES */}
        <motion.div layout
          className={`flex flex-wrap justify-center w-full ${small ? "gap-3 sm:gap-5" : "gap-6 sm:gap-10"}`}>
          <AnimatePresence mode="popLayout">
            {availableColors.map((color, index) => {
              const isSelected = selected.some(c => c.id === color.id);
              return (
                <motion.div key={`${activeTab}-${color.id}`}
                  initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", delay: index * 0.06 }}>
                  <PaintTube color={color} isSelected={isSelected} onClick={() => handleColorClick(color)} small={small} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* ERROR MESSAGE */}
        <div className="h-8 flex items-center justify-center">
          <AnimatePresence>
            {errorMsg && (
              <motion.div key="err"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={shake ? { opacity:1, scale:1, x:[-10,10,-8,8,-4,4,0] } : { opacity:1, scale:1, x:0 }}
                exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.4 }}
                className="px-5 py-2 rounded-full font-bold text-sm text-white"
                style={{ background:"rgba(255,50,50,0.85)", boxShadow:"0 0 20px rgba(255,50,50,0.5)" }}
                data-testid="error-message">
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* MIXING BOWL */}
        <AnimatePresence mode="wait">
          {showBowl && !result && selected.length === 2 && (
            <motion.div key="bowl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <MixingBowl
                color1={selected[0]} color2={selected[1]}
                resultHex={pendingBlend?.hex ?? null}
                onComplete={handleMixComplete}
              />
            </motion.div>
          )}

          {/* RESULT */}
          {result && (
            <motion.div key="result"
              initial={{ opacity: 0, scale: 0.5, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 250, damping: 20 }}
              className="flex flex-col items-center gap-5 w-full">

              <div className="relative">
                <motion.div className="absolute inset-0 rounded-full blur-3xl"
                  style={{ backgroundColor: result.hex, opacity: 0.6 }}
                  animate={{ scale:[1,1.3,1], opacity:[0.5,0.8,0.5] }}
                  transition={{ duration:2, repeat:Infinity }} />
                <motion.div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full flex flex-col items-center justify-center"
                  style={{ backgroundColor: result.hex,
                    boxShadow: `0 0 0 6px rgba(255,255,255,0.2), 0 0 60px ${result.hex}cc, 0 20px 40px rgba(0,0,0,0.5)` }}
                  animate={{ scale:[1,1.04,1] }} transition={{ duration:2, repeat:Infinity, ease:"easeInOut" }}
                  data-testid="result-box">
                  <span className="text-white/80 font-bold text-xs sm:text-sm uppercase tracking-widest">{result.typeDesc}</span>
                  <span className="text-white font-black text-2xl sm:text-3xl text-center leading-tight px-4 drop-shadow-xl">{result.name}</span>
                </motion.div>
              </div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="px-6 py-3 rounded-2xl text-center"
                style={{ background:"rgba(255,255,255,0.08)", backdropFilter:"blur(10px)", border:"1px solid rgba(255,255,255,0.15)" }}>
                <p className="font-bold text-base sm:text-lg" data-testid="result-text">
                  <span style={{ color: selected[0].hex, textShadow:`0 0 12px ${selected[0].hex}` }}>{selected[0].name}</span>
                  <span className="text-white/70"> campur </span>
                  <span style={{ color: selected[1].hex, textShadow:`0 0 12px ${selected[1].hex}` }}>{selected[1].name}</span>
                  <span className="text-white/70"> menghasilkan </span>
                  <span style={{ color: result.hex, textShadow:`0 0 12px ${result.hex}` }}>{result.name}</span>
                </p>
              </motion.div>

              <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                onClick={handleReset} data-testid="btn-reset"
                className="flex items-center gap-2 px-6 py-3 rounded-full font-extrabold text-white text-sm sm:text-base"
                style={{ background:"linear-gradient(135deg,#FF2D2D,#9333EA)", boxShadow:"0 4px 20px rgba(147,51,234,0.5)" }}
                whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}>
                <RefreshCcw className="w-4 h-4" />
                Mula Semula
              </motion.button>
            </motion.div>
          )}

          {/* EMPTY STATE */}
          {!showBowl && !result && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-2">
              <div className="flex gap-3 items-center">
                {[selected[0], selected[1]].map((c, i) => (
                  <motion.div key={i} className="w-11 h-11 rounded-full border-2 border-white/20"
                    style={{ backgroundColor: c ? c.hex : "transparent", opacity: c ? 1 : 0.2 }}
                    animate={c ? { scale:[1,1.1,1] } : {}} transition={{ duration:1, repeat:Infinity }} />
                ))}
                <span className="text-white/40 font-bold text-sm">
                  {selected.length === 0 ? "Pilih 2 tiub cat" : "Pilih 1 lagi"}
                </span>
              </div>
              {selected.length > 0 && (
                <button onClick={handleReset} className="text-white/35 text-xs font-semibold hover:text-white/60 transition-colors">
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
