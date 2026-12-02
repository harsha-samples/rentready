"use client";

import { motion } from "framer-motion";

const EASE3: [number, number, number, number] = [0.4, 0, 0.6, 1];

// Shared blink keyframes — double-blink every ~6 seconds
const BLINK_KF = [1, 1, 0.07, 1, 1, 0.07, 1, 1];
const BLINK_T  = [0, 0.38, 0.4, 0.44, 0.58, 0.60, 0.64, 1];

export function Mascot({ style }: { style?: React.CSSProperties }) {
  return (
    <div style={{ position: "relative", display: "inline-block", lineHeight: 0, ...style }}>

      {/* Ground shadow — shrinks as character floats up */}
      <motion.div
        style={{
          position: "absolute",
          bottom: 2,
          left: "50%",
          translate: "-50% 0",
          width: 88,
          height: 16,
          background: "radial-gradient(ellipse, rgba(0,0,0,0.35) 0%, transparent 70%)",
          borderRadius: "50%",
        }}
        animate={{ scaleX: [1, 0.65, 1], opacity: [0.9, 0.45, 0.9] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: EASE3 }}
      />

      {/* ── Main floating body ── */}
      <motion.svg
        viewBox="0 0 200 295"
        style={{ width: 160, height: 236, display: "block", overflow: "visible" }}
        animate={{ y: [0, -15, 0], rotate: [-0.8, 0.8, -0.8] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: EASE3 }}
      >
        <defs>
          {/* ---- HEAD: radial focal-point gradient = sphere illusion ---- */}
          <radialGradient id="rr_headBase" cx="37%" cy="28%" r="75%" fx="28%" fy="20%">
            <stop offset="0%"   stopColor="#5ba8e8" />
            <stop offset="28%"  stopColor="#2060a8" />
            <stop offset="62%"  stopColor="#0d2f60" />
            <stop offset="100%" stopColor="#050e22" />
          </radialGradient>
          {/* soft specular blob on top-left of head */}
          <radialGradient id="rr_headSpec" cx="28%" cy="22%" r="38%" fx="24%" fy="16%">
            <stop offset="0%"   stopColor="rgba(255,255,255,0.5)" />
            <stop offset="55%"  stopColor="rgba(255,255,255,0.08)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>

          {/* ---- FACE: warm skin with top-center light ---- */}
          <radialGradient id="rr_face" cx="45%" cy="35%" r="68%">
            <stop offset="0%"   stopColor="#ffe4c0" />
            <stop offset="55%"  stopColor="#f5b880" />
            <stop offset="100%" stopColor="#c87a4a" />
          </radialGradient>

          {/* ---- BODY: horizontal cylinder gradient ---- */}
          <linearGradient id="rr_bodyH" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#2a6abc" />
            <stop offset="22%"  stopColor="#1a4e98" />
            <stop offset="55%"  stopColor="#0d2f60" />
            <stop offset="85%"  stopColor="#081e40" />
            <stop offset="100%" stopColor="#040c1c" />
          </linearGradient>
          {/* top/bottom depth layer over body */}
          <linearGradient id="rr_bodyV" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%"   stopColor="rgba(255,255,255,0.14)" />
            <stop offset="35%"  stopColor="rgba(255,255,255,0.0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.32)" />
          </linearGradient>

          {/* ---- ARMS ---- */}
          <linearGradient id="rr_arm" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#2060a8" />
            <stop offset="100%" stopColor="#050e22" />
          </linearGradient>

          {/* ---- LEGS ---- */}
          <linearGradient id="rr_leg" x1="0%" y1="0%" x2="30%" y2="100%">
            <stop offset="0%"   stopColor="#1a4e98" />
            <stop offset="100%" stopColor="#040c1c" />
          </linearGradient>

          {/* ---- SHOES ---- */}
          <radialGradient id="rr_shoe" cx="38%" cy="32%" r="68%">
            <stop offset="0%"   stopColor="#2a2a40" />
            <stop offset="100%" stopColor="#08080f" />
          </radialGradient>

          {/* ---- CLIPBOARD ---- */}
          <linearGradient id="rr_clip" x1="0%" y1="0%" x2="12%" y2="100%">
            <stop offset="0%"   stopColor="#faf6ee" />
            <stop offset="100%" stopColor="#ece4d0" />
          </linearGradient>

          {/* ---- IRIS ---- */}
          <radialGradient id="rr_iris" cx="38%" cy="32%" r="68%">
            <stop offset="0%"   stopColor="#6b3e1a" />
            <stop offset="100%" stopColor="#1a0a04" />
          </radialGradient>

          {/* drop shadow on whole character */}
          <filter id="rr_drop" x="-28%" y="-18%" width="156%" height="150%">
            <feDropShadow dx="2" dy="6" stdDeviation="7" floodColor="#000820" floodOpacity="0.45" />
          </filter>
          <filter id="rr_dropSm" x="-20%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="1" dy="3" stdDeviation="4" floodColor="#000820" floodOpacity="0.3" />
          </filter>
          <filter id="rr_limeGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* ════════════════════════════════════
            LAYER ORDER (back → front):
            shoes → legs → left-arm → body → right-arm+clipboard → head → face features → hat
            ════════════════════════════════════ */}

        {/* ── SHOES ── */}
        <ellipse cx="77"  cy="274" rx="23" ry="11" fill="url(#rr_shoe)" />
        <ellipse cx="123" cy="274" rx="23" ry="11" fill="url(#rr_shoe)" />
        {/* shine on shoe toes */}
        <ellipse cx="70"  cy="269" rx="9" ry="4" fill="rgba(255,255,255,0.09)" />
        <ellipse cx="116" cy="269" rx="9" ry="4" fill="rgba(255,255,255,0.09)" />

        {/* ── LEGS ── */}
        <rect x="62"  y="224" width="28" height="52" rx="10" fill="url(#rr_leg)" />
        <rect x="110" y="224" width="28" height="52" rx="10" fill="url(#rr_leg)" />
        {/* leg highlight strip */}
        <rect x="64"  y="226" width="10" height="32" rx="5" fill="rgba(255,255,255,0.09)" />
        <rect x="112" y="226" width="10" height="32" rx="5" fill="rgba(255,255,255,0.09)" />

        {/* ── LEFT ARM (behind body, slight sway) ── */}
        <motion.g
          style={{ transformOrigin: "50px 155px" }}
          animate={{ rotate: [-5, 5, -5] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: EASE3 }}
        >
          <path d="M 52 155 Q 26 168 22 202"
            stroke="url(#rr_arm)" strokeWidth="21" strokeLinecap="round" fill="none" />
          {/* left hand */}
          <circle cx="21" cy="204" r="13" fill="url(#rr_face)" filter="url(#rr_dropSm)" />
          <circle cx="15" cy="202" r="4"  fill="rgba(200,110,60,0.5)" />
          <circle cx="11" cy="198" r="4"  fill="rgba(200,110,60,0.5)" />
        </motion.g>

        {/* ── BODY ── */}
        <ellipse cx="100" cy="174" rx="53" ry="58" fill="url(#rr_bodyH)" filter="url(#rr_drop)" />
        <ellipse cx="100" cy="174" rx="53" ry="58" fill="url(#rr_bodyV)" />
        {/* shirt collar */}
        <ellipse cx="100" cy="124" rx="20" ry="10" fill="#e8eaf2" />
        {/* lime green TIE — sways opposite to body */}
        <motion.g
          style={{ transformOrigin: "100px 132px" }}
          animate={{ skewX: [-3, 3, -3] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: EASE3, delay: 0.1 }}
        >
          <path d="M 96 132 L 100 174 L 104 132 Z" fill="#c8f135" filter="url(#rr_limeGlow)" />
          <ellipse cx="100" cy="132" rx="5" ry="4" fill="#a8d020" />
        </motion.g>
        {/* AO shadow at bottom of body */}
        <ellipse cx="100" cy="228" rx="50" ry="8" fill="rgba(0,0,0,0.2)" />

        {/* ── RIGHT ARM + CLIPBOARD (in front of body) ── */}
        <motion.g
          style={{ transformOrigin: "150px 155px" }}
          animate={{ rotate: [4, -4, 4] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: EASE3, delay: 0.35 }}
        >
          <path d="M 148 155 Q 168 162 172 192"
            stroke="url(#rr_arm)" strokeWidth="21" strokeLinecap="round" fill="none" />
          {/* right hand */}
          <circle cx="173" cy="194" r="13" fill="url(#rr_face)" filter="url(#rr_dropSm)" />
          {/* finger nubs */}
          <circle cx="181" cy="190" r="4"  fill="rgba(200,110,60,0.5)" />
          <circle cx="184" cy="196" r="4"  fill="rgba(200,110,60,0.5)" />

          {/* ── CLIPBOARD ── */}
          <g transform="translate(153, 162) rotate(8)">
            {/* shadow behind clipboard */}
            <rect x="3" y="3" width="50" height="66" rx="5" fill="rgba(0,0,0,0.25)" />
            {/* main clipboard body */}
            <rect x="0" y="0" width="50" height="66" rx="5" fill="url(#rr_clip)" stroke="#cec0a0" strokeWidth="1" />
            {/* right-edge depth shadow */}
            <rect x="45" y="2" width="5" height="62" rx="0 5 5 0" fill="rgba(0,0,0,0.1)" />
            {/* lime header bar */}
            <rect x="0" y="0" width="50" height="13" rx="5 5 0 0" fill="#c8f135" />
            <rect x="0" y="8"  width="50" height="5"  fill="#c8f135" />
            {/* metal clip at top */}
            <rect x="17" y="-8" width="16" height="11" rx="3" fill="#9a9aaa" />
            <rect x="19" y="-6" width="12" height="7"  rx="2" fill="#bbbbcc" />
            {/* ruled lines */}
            <line x1="8" y1="22" x2="42" y2="22" stroke="#c8b898" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="31" x2="42" y2="31" stroke="#c8b898" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="40" x2="42" y2="40" stroke="#c8b898" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="49" x2="34" y2="49" stroke="#c8b898" strokeWidth="2" strokeLinecap="round" />
            {/* lime checkmark */}
            <path d="M 8 58 L 14 65 L 24 53"
              stroke="#c8f135" strokeWidth="3" fill="none"
              strokeLinecap="round" strokeLinejoin="round"
              filter="url(#rr_limeGlow)" />
          </g>
        </motion.g>

        {/* ── HEAD ── */}
        <circle cx="100" cy="72" r="54" fill="url(#rr_headBase)" filter="url(#rr_drop)" />
        {/* specular highlight — the key 3D cue */}
        <circle cx="100" cy="72" r="54" fill="url(#rr_headSpec)" />
        {/* rim light on lit (left) edge */}
        <path d="M 50 46 Q 40 72 54 102"
          stroke="rgba(130,190,255,0.22)" strokeWidth="9" fill="none" strokeLinecap="round" />

        {/* ── FACE ── */}
        <circle cx="100" cy="76" r="40" fill="url(#rr_face)" />
        {/* subtle AO ring at face edge */}
        <circle cx="100" cy="76" r="40" fill="none"
          stroke="rgba(0,0,0,0.1)" strokeWidth="6" />

        {/* ── EYEBROWS (raised = happy) ── */}
        <path d="M 76 56 Q 86 51 96 56"
          stroke="#6b3410" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 104 56 Q 114 51 124 56"
          stroke="#6b3410" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* ── EYES (with blink) ── */}
        <motion.g
          style={{ transformOrigin: "86px 68px" }}
          animate={{ scaleY: BLINK_KF }}
          transition={{ duration: 6.5, times: BLINK_T, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="86" cy="68" r="10" fill="white" />
          <circle cx="86" cy="68" r="10" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="1.5" />
          <circle cx="88" cy="69" r="6"  fill="url(#rr_iris)" />
          <circle cx="89" cy="70" r="3.5" fill="#08080f" />
          {/* shine dots */}
          <circle cx="83" cy="64" r="2.2" fill="white" opacity="0.95" />
          <circle cx="87" cy="63" r="1.1" fill="rgba(255,255,255,0.65)" />
        </motion.g>

        <motion.g
          style={{ transformOrigin: "114px 68px" }}
          animate={{ scaleY: BLINK_KF }}
          transition={{ duration: 6.5, times: BLINK_T, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="114" cy="68" r="10" fill="white" />
          <circle cx="114" cy="68" r="10" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="1.5" />
          <circle cx="116" cy="69" r="6"  fill="url(#rr_iris)" />
          <circle cx="117" cy="70" r="3.5" fill="#08080f" />
          <circle cx="111" cy="64" r="2.2" fill="white" opacity="0.95" />
          <circle cx="115" cy="63" r="1.1" fill="rgba(255,255,255,0.65)" />
        </motion.g>

        {/* ── CHEEK BLUSH ── */}
        <ellipse cx="72"  cy="82" rx="12" ry="7" fill="rgba(255,110,90,0.18)" />
        <ellipse cx="128" cy="82" rx="12" ry="7" fill="rgba(255,110,90,0.18)" />

        {/* ── SMILE ── */}
        <path d="M 83 88 Q 100 104 117 88"
          stroke="#b84a28" strokeWidth="3.5" strokeLinecap="round"
          fill="rgba(180,60,35,0.18)" />
        {/* hint of teeth */}
        <path d="M 86 90 Q 100 102 114 90"
          fill="rgba(255,255,255,0.75)" stroke="none" />

        {/* ── INSPECTOR CAP ── */}
        {/* brim */}
        <ellipse cx="100" cy="24" rx="62" ry="12" fill="#06101e" />
        {/* crown */}
        <rect x="52" y="8" width="96" height="22" rx="8" fill="#0a1e3c" />
        {/* crown top highlight */}
        <rect x="58" y="10" width="32" height="6" rx="3" fill="rgba(255,255,255,0.09)" />
        {/* lime band */}
        <rect x="52" y="24" width="96" height="6" fill="#c8f135" filter="url(#rr_limeGlow)" />
        {/* brim shadow underneath */}
        <ellipse cx="100" cy="28" rx="62" ry="6" fill="rgba(0,0,0,0.3)" />
        {/* RR badge on cap */}
        <text x="100" y="22" textAnchor="middle"
          fill="white" fontSize="10" fontWeight="700"
          fontFamily="Georgia, serif" letterSpacing="1.5">
          RR
        </text>

      </motion.svg>
    </div>
  );
}
