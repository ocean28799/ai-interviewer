'use client';

import { motion } from 'framer-motion';

interface AIAvatarProps {
  size?: number;
  className?: string;
  state?: 'idle' | 'speaking' | 'listening';
}

export default function AIAvatar({ 
  size = 200, 
  className = '',
  state = 'idle'
}: AIAvatarProps) {
  
  return (
    <div 
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Outer glow rings */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Listening pulse rings */}
      {state === 'listening' && (
        <>
          {[0, 0.4, 0.8].map((delay, i) => (
            <motion.div
              key={i}
              className="absolute inset-2 rounded-full border border-cyan-400/50"
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ 
                scale: [1, 1.4, 1.8], 
                opacity: [0.6, 0.3, 0] 
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
                delay
              }}
            />
          ))}
        </>
      )}
      
      {/* Speaking energy waves */}
      {state === 'speaking' && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(34,211,238,0.3) 0%, transparent 60%)',
          }}
          animate={{ 
            scale: [1, 1.15, 1],
            opacity: [0.6, 1, 0.6]
          }}
          transition={{ 
            duration: 0.3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}
      
      {/* Main Avatar SVG - Anime Style Robot */}
      <motion.svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        className="relative z-10"
        animate={state === 'idle' ? {
          y: [0, -3, 0],
        } : {}}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <defs>
          {/* Main face gradient */}
          <linearGradient id="faceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          
          {/* Metallic highlight */}
          <linearGradient id="metallicHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          
          {/* Eye glow gradient */}
          <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="60%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#0e7490" />
          </radialGradient>
          
          {/* Core energy gradient */}
          <radialGradient id="coreEnergy" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="50%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#0891b2" />
          </radialGradient>
          
          {/* Hair gradient */}
          <linearGradient id="hairGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          
          {/* Filters */}
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          <filter id="innerShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feOffset dx="0" dy="2"/>
            <feGaussianBlur stdDeviation="2"/>
            <feComposite in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1"/>
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.3 0"/>
            <feBlend mode="normal" in2="SourceGraphic"/>
          </filter>

          <clipPath id="faceClip">
            <ellipse cx="100" cy="105" rx="65" ry="72" />
          </clipPath>
        </defs>
        
        {/* Background circle - subtle tech ring */}
        <circle cx="100" cy="100" r="95" fill="none" stroke="url(#metallicHighlight)" strokeWidth="1" opacity="0.3" />
        <circle cx="100" cy="100" r="90" fill="none" stroke="#475569" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.4" />
        
        {/* Outer head shell */}
        <ellipse cx="100" cy="100" rx="75" ry="80" fill="url(#hairGradient)" />
        
        {/* Hair/Helmet - Anime style */}
        <path
          d="M 35 90 
             Q 30 60, 55 40 
             Q 75 25, 100 22 
             Q 125 25, 145 40 
             Q 170 60, 165 90
             Q 160 75, 145 65
             Q 125 55, 100 52
             Q 75 55, 55 65
             Q 40 75, 35 90"
          fill="url(#hairGradient)"
        />
        
        {/* Hair shine */}
        <path
          d="M 50 55 Q 70 45, 90 48 Q 80 55, 55 65 Z"
          fill="#475569"
          opacity="0.6"
        />
        <path
          d="M 110 48 Q 130 45, 150 55 L 145 65 Q 120 55, 110 48 Z"
          fill="#475569"
          opacity="0.6"
        />
        
        {/* Face base */}
        <ellipse cx="100" cy="108" rx="58" ry="62" fill="url(#faceGradient)" filter="url(#innerShadow)" />
        
        {/* Face highlight */}
        <ellipse cx="100" cy="95" rx="45" ry="40" fill="white" opacity="0.15" />
        
        {/* Tech lines on temples */}
        <path d="M 48 95 L 42 100 L 48 105" stroke="#0891b2" strokeWidth="2" fill="none" opacity="0.6" />
        <path d="M 152 95 L 158 100 L 152 105" stroke="#0891b2" strokeWidth="2" fill="none" opacity="0.6" />
        
        {/* Left Eye */}
        <g>
          {/* Eye socket */}
          <ellipse cx="72" cy="100" rx="18" ry="16" fill="#1e293b" />
          
          {/* Eye glow background */}
          <motion.ellipse
            cx="72"
            cy="100"
            rx="15"
            ry="13"
            fill="url(#eyeGlow)"
            filter="url(#glow)"
            animate={state === 'speaking' ? {
              opacity: [0.8, 1, 0.8],
            } : state === 'listening' ? {
              opacity: [0.6, 1, 0.6],
            } : {
              opacity: [0.7, 0.9, 0.7],
            }}
            transition={{
              duration: state === 'speaking' ? 0.3 : 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Iris */}
          <motion.circle
            cx="72"
            cy="100"
            r="6"
            fill="#0e7490"
            animate={state === 'listening' ? {
              cx: [72, 75, 69, 72],
            } : {}}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Pupil */}
          <motion.circle
            cx="72"
            cy="100"
            r="3"
            fill="#164e63"
            animate={state === 'listening' ? {
              cx: [72, 75, 69, 72],
            } : {}}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Eye shine */}
          <circle cx="68" cy="96" r="3" fill="white" opacity="0.9" />
          <circle cx="76" cy="103" r="1.5" fill="white" opacity="0.5" />
          
          {/* Blink overlay */}
          <motion.ellipse
            cx="72"
            cy="100"
            rx="18"
            ry="16"
            fill="url(#faceGradient)"
            animate={{
              scaleY: [0, 0, 1, 0, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              times: [0, 0.48, 0.5, 0.52, 1],
              ease: "easeInOut"
            }}
            style={{ transformOrigin: '72px 100px' }}
          />
        </g>
        
        {/* Right Eye */}
        <g>
          {/* Eye socket */}
          <ellipse cx="128" cy="100" rx="18" ry="16" fill="#1e293b" />
          
          {/* Eye glow background */}
          <motion.ellipse
            cx="128"
            cy="100"
            rx="15"
            ry="13"
            fill="url(#eyeGlow)"
            filter="url(#glow)"
            animate={state === 'speaking' ? {
              opacity: [0.8, 1, 0.8],
            } : state === 'listening' ? {
              opacity: [0.6, 1, 0.6],
            } : {
              opacity: [0.7, 0.9, 0.7],
            }}
            transition={{
              duration: state === 'speaking' ? 0.3 : 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Iris */}
          <motion.circle
            cx="128"
            cy="100"
            r="6"
            fill="#0e7490"
            animate={state === 'listening' ? {
              cx: [128, 131, 125, 128],
            } : {}}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Pupil */}
          <motion.circle
            cx="128"
            cy="100"
            r="3"
            fill="#164e63"
            animate={state === 'listening' ? {
              cx: [128, 131, 125, 128],
            } : {}}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Eye shine */}
          <circle cx="124" cy="96" r="3" fill="white" opacity="0.9" />
          <circle cx="132" cy="103" r="1.5" fill="white" opacity="0.5" />
          
          {/* Blink overlay */}
          <motion.ellipse
            cx="128"
            cy="100"
            rx="18"
            ry="16"
            fill="url(#faceGradient)"
            animate={{
              scaleY: [0, 0, 1, 0, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              times: [0, 0.48, 0.5, 0.52, 1],
              ease: "easeInOut"
            }}
            style={{ transformOrigin: '128px 100px' }}
          />
        </g>
        
        {/* Nose - subtle anime style */}
        <path d="M 100 112 L 97 120 Q 100 122, 103 120 Z" fill="#94a3b8" opacity="0.3" />
        
        {/* Mouth */}
        {state === 'speaking' ? (
          <g>
            {/* Mouth opening */}
            <motion.ellipse
              cx="100"
              cy="138"
              rx="15"
              fill="#1e293b"
              animate={{
                ry: [4, 10, 6, 12, 4],
              }}
              transition={{
                duration: 0.4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            {/* Inner mouth glow */}
            <motion.ellipse
              cx="100"
              cy="138"
              rx="10"
              fill="url(#coreEnergy)"
              opacity="0.5"
              animate={{
                ry: [2, 6, 3, 8, 2],
              }}
              transition={{
                duration: 0.4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            {/* Teeth hint */}
            <rect x="92" y="134" width="16" height="3" rx="1" fill="white" opacity="0.8" />
          </g>
        ) : (
          <g>
            {/* Gentle smile */}
            <motion.path
              d="M 85 135 Q 100 145, 115 135"
              stroke="#64748b"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              animate={{
                d: [
                  "M 85 135 Q 100 145, 115 135",
                  "M 85 136 Q 100 144, 115 136",
                  "M 85 135 Q 100 145, 115 135",
                ]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            {/* Lip shine */}
            <ellipse cx="100" cy="137" rx="8" ry="2" fill="white" opacity="0.1" />
          </g>
        )}
        
        {/* Cheek blush - anime style */}
        <ellipse cx="55" cy="118" rx="10" ry="6" fill="#f472b6" opacity="0.15" />
        <ellipse cx="145" cy="118" rx="10" ry="6" fill="#f472b6" opacity="0.15" />
        
        {/* Ear pieces / Tech accessories */}
        <g>
          {/* Left ear */}
          <rect x="28" y="92" width="8" height="20" rx="3" fill="url(#metallicHighlight)" />
          <motion.rect 
            x="30" 
            y="98" 
            width="4" 
            height="8" 
            rx="2" 
            fill="url(#coreEnergy)"
            animate={{
              opacity: state === 'listening' ? [0.5, 1, 0.5] : [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: state === 'listening' ? 0.5 : 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Right ear */}
          <rect x="164" y="92" width="8" height="20" rx="3" fill="url(#metallicHighlight)" />
          <motion.rect 
            x="166" 
            y="98" 
            width="4" 
            height="8" 
            rx="2" 
            fill="url(#coreEnergy)"
            animate={{
              opacity: state === 'listening' ? [0.5, 1, 0.5] : [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: state === 'listening' ? 0.5 : 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </g>
        
        {/* Forehead gem / AI indicator */}
        <g>
          <circle cx="100" cy="68" r="8" fill="url(#metallicHighlight)" />
          <motion.circle
            cx="100"
            cy="68"
            r="5"
            fill="url(#coreEnergy)"
            filter="url(#glow)"
            animate={{
              opacity: state === 'speaking' ? [0.7, 1, 0.7] : [0.5, 0.8, 0.5],
              scale: state === 'speaking' ? [1, 1.1, 1] : [1, 1.05, 1],
            }}
            transition={{
              duration: state === 'speaking' ? 0.3 : 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            style={{ transformOrigin: '100px 68px' }}
          />
          <circle cx="98" cy="66" r="1.5" fill="white" opacity="0.8" />
        </g>
      </motion.svg>
      
      {/* Status indicator */}
      <motion.div
        className={`absolute bottom-1 right-1 flex items-center gap-1.5 px-2 py-1 rounded-full z-20 backdrop-blur-sm ${
          state === 'speaking' ? 'bg-emerald-500/20 border border-emerald-400/50' :
          state === 'listening' ? 'bg-amber-500/20 border border-amber-400/50' :
          'bg-slate-500/20 border border-slate-400/30'
        }`}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <motion.div
          className={`w-2 h-2 rounded-full ${
            state === 'speaking' ? 'bg-emerald-400' :
            state === 'listening' ? 'bg-amber-400' :
            'bg-cyan-400'
          }`}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: state === 'speaking' ? 0.3 : 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{
            boxShadow: state === 'speaking' ? '0 0 8px #34d399' :
                       state === 'listening' ? '0 0 8px #fbbf24' :
                       '0 0 8px #22d3ee'
          }}
        />
        <span className={`text-[10px] font-medium ${
          state === 'speaking' ? 'text-emerald-300' :
          state === 'listening' ? 'text-amber-300' :
          'text-slate-400'
        }`}>
          {state === 'speaking' ? 'Speaking' :
           state === 'listening' ? 'Listening' :
           'Ready'}
        </span>
      </motion.div>
    </div>
  );
}
