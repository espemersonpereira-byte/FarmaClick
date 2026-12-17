import React, { useId } from 'react';

interface ColoredIconProps {
  className?: string;
}

/**
 * Shared pastel icon container for uniform modular cards & list rows.
 * Matches FarmaClick's clean clinical aesthetic while giving each module a vibrant identity.
 */
export const PastelIconBox: React.FC<{
  tone: 'coral' | 'orange' | 'blue' | 'teal' | 'purple' | 'emerald' | 'rose' | 'amber' | 'sky' | 'indigo';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}> = ({ tone, size = 'md', children, className = '' }) => {
  const toneClasses: Record<string, string> = {
    coral: 'bg-rose-50 dark:bg-rose-950/45 border-rose-100/90 dark:border-rose-900/50',
    orange: 'bg-orange-50 dark:bg-orange-950/45 border-orange-100/90 dark:border-orange-900/50',
    blue: 'bg-blue-50 dark:bg-blue-950/45 border-blue-100/90 dark:border-blue-900/50',
    teal: 'bg-teal-50 dark:bg-teal-950/45 border-teal-100/90 dark:border-teal-900/50',
    purple: 'bg-violet-50 dark:bg-violet-950/45 border-violet-100/90 dark:border-violet-900/50',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-100/90 dark:border-emerald-900/50',
    rose: 'bg-pink-50 dark:bg-pink-950/45 border-pink-100/90 dark:border-pink-900/50',
    amber: 'bg-amber-50 dark:bg-amber-950/45 border-amber-100/90 dark:border-amber-900/50',
    sky: 'bg-sky-50 dark:bg-sky-950/45 border-sky-100/90 dark:border-sky-900/50',
    indigo: 'bg-indigo-50 dark:bg-indigo-950/45 border-indigo-100/90 dark:border-indigo-900/50',
  };

  const sizeClasses = {
    sm: 'w-10 h-10 rounded-xl',
    md: 'w-12 h-12 rounded-2xl',
    lg: 'w-14 h-14 rounded-2xl',
  }[size];

  return (
    <div
      className={`inline-flex items-center justify-center border shrink-0 select-none ${sizeClasses} ${toneClasses[tone]} ${className}`}
    >
      {children}
    </div>
  );
};

/** 1. Fármacos ANVISA / Remédios — Bicolor Red-Coral & Amber-Yellow Capsule (matches Splash CapsuleLogo) */
export const BicolorCapsuleIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`capRed-${uid}`} x1="16" y1="8" x2="48" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="45%" stopColor="#F87171" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
        <linearGradient id={`capYel-${uid}`} x1="16" y1="32" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`capShine-${uid}`} x1="23" y1="10" x2="23" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <g transform="rotate(45 32 32)">
        <path d="M20 20C20 13.37 25.37 8 32 8C38.63 8 44 13.37 44 20V32H20V20Z" fill={`url(#capRed-${uid})`} />
        <path d="M20 32H44V44C44 50.63 38.63 56 32 56C25.37 56 20 50.63 20 44V32Z" fill={`url(#capYel-${uid})`} />
        <line x1="20" y1="32" x2="44" y2="32" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.6" />
        <rect x="23.5" y="12" width="3.6" height="39" rx="1.8" fill={`url(#capShine-${uid})`} />
      </g>
    </svg>
  );
};

/** 2. Interações Medicamentosas — Two vibrant pills + alert spark in Orange & Royal Purple */
export const InteractionsDuoIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`intOrg-${uid}`} x1="10" y1="12" x2="36" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="50%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={`intPur-${uid}`} x1="28" y1="18" x2="54" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="50%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      {/* Left Pill (Orange) */}
      <g transform="rotate(-32 23 30)">
        <rect x="14" y="12" width="18" height="36" rx="9" fill={`url(#intOrg-${uid})`} />
        <rect x="17" y="16" width="3" height="26" rx="1.5" fill="#FFFFFF" fillOpacity="0.45" />
      </g>
      {/* Right Pill (Purple) */}
      <g transform="rotate(32 41 34)">
        <rect x="32" y="16" width="18" height="36" rx="9" fill={`url(#intPur-${uid})`} />
        <rect x="35" y="20" width="3" height="26" rx="1.5" fill="#FFFFFF" fillOpacity="0.4" />
      </g>
      {/* Crisp Alert Center Badge */}
      <circle cx="32" cy="32" r="10.5" fill="#FFFFFF" />
      <circle cx="32" cy="32" r="8.5" fill="#F97316" />
      <rect x="30.8" y="27" width="2.4" height="6.2" rx="1.2" fill="#FFFFFF" />
      <circle cx="32" cy="36.2" r="1.4" fill="#FFFFFF" />
    </svg>
  );
};

/** 3. Receitas Controladas (Portaria 344/98) — Clipboard / Prescription Pad in Blue & Deep Navy */
export const ControlledRxIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`rxBoard-${uid}`} x1="12" y1="10" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`rxClip-${uid}`} x1="22" y1="6" x2="42" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      {/* Clipboard Body */}
      <rect x="13" y="12" width="38" height="46" rx="8" fill={`url(#rxBoard-${uid})`} />
      {/* Inner White Prescription Sheet */}
      <rect x="18" y="19" width="28" height="34" rx="4" fill="#F8FAFC" />
      {/* Top Metal Clip */}
      <rect x="23" y="7" width="18" height="10" rx="5" fill={`url(#rxClip-${uid})`} />
      <circle cx="32" cy="12" r="2" fill="#FFFFFF" />
      {/* Rx Lines */}
      <rect x="22" y="25" width="12" height="3.2" rx="1.6" fill="#2563EB" />
      <rect x="22" y="32" width="20" height="2.8" rx="1.4" fill="#94A3B8" />
      <rect x="22" y="38" width="16" height="2.8" rx="1.4" fill="#94A3B8" />
      {/* Lock / Controlled Seal */}
      <circle cx="44" cy="46" r="8" fill="#1E40AF" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M41.5 46L43.2 47.7L46.8 44" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** 4. SNCR / Uso Hospitalar — Hospital Shield & Medical Cross in Petroleum Teal & Aqua */
export const HospitalShieldIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`hospSh-${uid}`} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="50%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <path
        d="M32 7L51 14.5V30.5C51 43.2 42.9 52.8 32 57C21.1 52.8 13 43.2 13 30.5V14.5L32 7Z"
        fill={`url(#hospSh-${uid})`}
      />
      <path
        d="M32 10.5L16.5 16.7V30.3C16.5 35.4 18.2 40.1 21 44"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Crisp White Hospital Cross */}
      <rect x="28" y="20" width="8" height="22" rx="2.5" fill="#FFFFFF" />
      <rect x="21" y="27" width="22" height="8" rx="2.5" fill="#FFFFFF" />
    </svg>
  );
};

/** 5. Scanner de Prescrição (OCR) — Camera / Scanner in Vibrant Purple & White */
export const OcrScannerIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ocrPur-${uid}`} x1="8" y1="12" x2="56" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      {/* Rounded Camera / Scanner Body */}
      <rect x="8" y="16" width="48" height="36" rx="10" fill={`url(#ocrPur-${uid})`} />
      {/* Top Camera Notch */}
      <path d="M22 16L25.5 11H38.5L42 16H22Z" fill="#7C3AED" />
      {/* Soft Top Gloss */}
      <rect x="13" y="20" width="38" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.22" />
      {/* White Viewfinder Brackets */}
      <path d="M16 29V24H21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 29V24H43" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 39V44H21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 39V44H43" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Center Lens */}
      <circle cx="32" cy="34" r="9.5" fill="#FFFFFF" />
      <circle cx="32" cy="34" r="6" fill="#7C3AED" />
      <circle cx="30" cy="32" r="2" fill="#FFFFFF" fillOpacity="0.75" />
    </svg>
  );
};

/** 6. Indicações / Cuidados / Meus Remédios — Emerald Green Heart & Medicine Bottle */
export const CareHeartBottleIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`careEm-${uid}`} x1="10" y1="12" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="45%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      {/* Heart Silhouette */}
      <path
        d="M32 54C32 54 11 41.2 11 24.8C11 17.6 16.6 12 23.6 12C27.8 12 30.8 14.1 32 16.5C33.2 14.1 36.2 12 40.4 12C47.4 12 53 17.6 53 24.8C53 41.2 32 54 32 54Z"
        fill={`url(#careEm-${uid})`}
      />
      {/* Highlight */}
      <path d="M17.5 23.5C17.5 19.8 20.2 17 23.8 17" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2.8" strokeLinecap="round" />
      {/* Crisp White Plus */}
      <rect x="29.3" y="24" width="5.4" height="15" rx="2" fill="#FFFFFF" />
      <rect x="24.5" y="28.8" width="15" height="5.4" rx="2" fill="#FFFFFF" />
    </svg>
  );
};

/** 7. SNCR / Receita Digital — Teal & Cyan QR Verification Document */
export const SncrDigitalRxIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sncrGr-${uid}`} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <rect x="11" y="10" width="42" height="44" rx="10" fill={`url(#sncrGr-${uid})`} />
      {/* QR Pattern in White */}
      <rect x="18" y="17" width="11" height="11" rx="2.5" stroke="#FFFFFF" strokeWidth="2.8" />
      <rect x="22" y="21" width="3" height="3" rx="0.8" fill="#FFFFFF" />
      <rect x="35" y="17" width="11" height="11" rx="2.5" stroke="#FFFFFF" strokeWidth="2.8" />
      <rect x="39" y="21" width="3" height="3" rx="0.8" fill="#FFFFFF" />
      <rect x="18" y="35" width="11" height="11" rx="2.5" stroke="#FFFFFF" strokeWidth="2.8" />
      <rect x="22" y="39" width="3" height="3" rx="0.8" fill="#FFFFFF" />
      {/* Checkmark seal */}
      <circle cx="42" cy="42" r="7.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M39 42L41.1 44.1L45.2 40" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** 8. Receitas Salvas — Vibrant Emerald Folder */
export const SavedRxFolderIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`fldGr-${uid}`} x1="10" y1="14" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <path d="M10 18C10 14.7 12.7 12 16 12H26L31 17H48C51.3 17 54 19.7 54 23V46C54 49.3 51.3 52 48 52H16C12.7 52 10 49.3 10 46V18Z" fill={`url(#fldGr-${uid})`} />
      <rect x="16" y="25" width="32" height="20" rx="5" fill="#FFFFFF" fillOpacity="0.92" />
      <rect x="21" y="31" width="16" height="3" rx="1.5" fill="#059669" />
      <rect x="21" y="37" width="22" height="2.6" rx="1.3" fill="#94A3B8" />
    </svg>
  );
};

/** 9. Intervenções Farmacêuticas — Bright Cyan/Blue Clinical Check Clipboard */
export const InterventionCheckIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`itvGr-${uid}`} x1="10" y1="10" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="55%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#0E7490" />
        </linearGradient>
      </defs>
      <rect x="12" y="10" width="40" height="44" rx="10" fill={`url(#itvGr-${uid})`} />
      <circle cx="32" cy="32" r="13" fill="#FFFFFF" />
      <path d="M26 32.3L30 36.3L38.5 27.8" stroke="#0891B2" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** 10. Casos Clínicos — Indigo & Violet Open Book */
export const ClinicalCasesIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`casGr-${uid}`} x1="8" y1="14" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
      </defs>
      <rect x="9" y="13" width="46" height="38" rx="9" fill={`url(#casGr-${uid})`} />
      <path d="M32 18V46" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="15" y="21" width="12" height="3" rx="1.5" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="15" y="28" width="12" height="2.6" rx="1.3" fill="#FFFFFF" fillOpacity="0.65" />
      <rect x="15" y="34" width="9" height="2.6" rx="1.3" fill="#FFFFFF" fillOpacity="0.65" />
      <rect x="37" y="21" width="12" height="3" rx="1.5" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="37" y="28" width="12" height="2.6" rx="1.3" fill="#FFFFFF" fillOpacity="0.65" />
      <rect x="37" y="34" width="9" height="2.6" rx="1.3" fill="#FFFFFF" fillOpacity="0.65" />
    </svg>
  );
};

/** 11. Questões / Quiz — Golden Amber Trophy / Medal */
export const QuizMedalIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`qzGr-${uid}`} x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <path d="M22 39L17 55L27 50L32 55L37 50L47 55L42 39" fill="#EF4444" />
      <circle cx="32" cy="27" r="16" fill={`url(#qzGr-${uid})`} />
      <circle cx="32" cy="27" r="12" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.8" />
      <path d="M32 19L34.5 24.2L40.2 25L36 29L37 34.6L32 31.9L27 34.6L28 29L23.8 25L29.5 24.2L32 19Z" fill="#FFFFFF" />
    </svg>
  );
};

/** 12. Bottom Nav — Home (Vibrant Blue/Sky House) */
export const HomeColorIcon: React.FC<ColoredIconProps> = ({ className = 'w-6 h-6' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`hmGr-${uid}`} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <path d="M11 30L32 12L53 30V51C53 53.2 51.2 55 49 55H15C12.8 55 11 53.2 11 51V30Z" fill={`url(#hmGr-${uid})`} />
      <path d="M8 30L32 10L56 30" stroke="#1D4ED8" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="26" y="36" width="12" height="19" rx="3" fill="#FFFFFF" />
    </svg>
  );
};

/** 13. Bottom Nav — More Grid (Multi-color Rounded Squares) */
export const MoreGridColorIcon: React.FC<ColoredIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="10" y="10" width="19" height="19" rx="6" fill="#F87171" />
    <rect x="35" y="10" width="19" height="19" rx="6" fill="#FBBF24" />
    <rect x="10" y="35" width="19" height="19" rx="6" fill="#14B8A6" />
    <rect x="35" y="35" width="19" height="19" rx="6" fill="#3B82F6" />
  </svg>
);

/** 14. Favoritos — Glossy Coral-Rose Heart */
export const HeartFavoriteColorIcon: React.FC<ColoredIconProps> = ({ className = 'w-6 h-6' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`hrtGr-${uid}`} x1="12" y1="12" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      <path
        d="M32 54C32 54 11 41.2 11 24.8C11 17.6 16.6 12 23.6 12C27.8 12 30.8 14.1 32 16.5C33.2 14.1 36.2 12 40.4 12C47.4 12 53 17.6 53 24.8C53 41.2 32 54 32 54Z"
        fill={`url(#hrtGr-${uid})`}
      />
      <path d="M18 24C18 20.4 20.6 17.5 24 17.5" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

/** 15. Histórico / Recentes — Sky Blue Clock */
export const ClockHistoryColorIcon: React.FC<ColoredIconProps> = ({ className = 'w-6 h-6' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`clkGr-${uid}`} x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="23" fill={`url(#clkGr-${uid})`} />
      <circle cx="32" cy="32" r="18" fill="#FFFFFF" />
      <path d="M32 21V32L40 36" stroke="#2563EB" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="2.8" fill="#1E3A8A" />
    </svg>
  );
};

/** 16. Configurações — Crisp Blue-Slate Gear */
export const SettingsGearColorIcon: React.FC<ColoredIconProps> = ({ className = 'w-6 h-6' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`stgGr-${uid}`} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>
      <path
        d="M27.6 10.5C28.2 8.4 30.1 7 32 7C33.9 7 35.8 8.4 36.4 10.5L37.4 13.8C38.8 14.3 40.1 15 41.3 15.8L44.5 14.4C46.5 13.5 48.9 14.2 50 16L52 19.5C53 21.3 52.6 23.6 51 24.9L48.4 27C48.6 28.6 48.6 30.3 48.4 32L51 34.1C52.6 35.4 53 37.7 52 39.5L50 43C48.9 44.8 46.5 45.5 44.5 44.6L41.3 43.2C40.1 44 38.8 44.7 37.4 45.2L36.4 48.5C35.8 50.6 33.9 52 32 52C30.1 52 28.2 50.6 27.6 48.5L26.6 45.2C25.2 44.7 23.9 44 22.7 43.2L19.5 44.6C17.5 45.5 15.1 44.8 14 43L12 39.5C11 37.7 11.4 35.4 13 34.1L15.6 32C15.4 30.3 15.4 28.6 15.6 27L13 24.9C11.4 23.6 11 21.3 12 19.5L14 16C15.1 14.2 17.5 13.5 19.5 14.4L22.7 15.8C23.9 15 25.2 14.3 26.6 13.8L27.6 10.5Z"
        fill={`url(#stgGr-${uid})`}
      />
      <circle cx="32" cy="29.5" r="8.5" fill="#FFFFFF" />
      <circle cx="32" cy="29.5" r="4.2" fill="#3B82F6" />
    </svg>
  );
};

/** 17. Patient Avatar & Professional Stethoscope for Mode Selection & Account */
export const PatientAvatarColorIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`patGr-${uid}`} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="22" r="11" fill={`url(#patGr-${uid})`} />
      <path d="M14 52C14 42.1 22.1 36 32 36C41.9 36 50 42.1 50 52V54H14V52Z" fill={`url(#patGr-${uid})`} />
      <circle cx="28.5" cy="18.5" r="2.2" fill="#FFFFFF" fillOpacity="0.45" />
    </svg>
  );
};

export const ProStethoscopeColorIcon: React.FC<ColoredIconProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`proGr-${uid}`} x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      <path d="M18 12V25C18 32.7 24.3 39 32 39C39.7 39 46 32.7 46 25V12" stroke={`url(#proGr-${uid})`} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M32 39V46C32 51 36 54 41 54C46 54 50 50.5 50 45.5V39" stroke="#1E3A8A" strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="36" r="6" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="18" cy="12" r="3.5" fill="#0F766E" />
      <circle cx="46" cy="12" r="3.5" fill="#0F766E" />
    </svg>
  );
};

/** 18. Patient Problem Shortcut Vibrant Icons */
export const ProblemShortcutColorIcon: React.FC<{ id: string; className?: string }> = ({
  id,
  className = 'w-7 h-7',
}) => {
  const uid = useId().replace(/:/g, '');
  switch (id) {
    case 'pressao':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="12" width="48" height="40" rx="12" fill="#FB7185" />
          <path d="M14 34H22L27 22L34 43L39 30L43 34H50" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'diabetes':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`dbGr-${uid}`} x1="18" y1="8" x2="46" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <path d="M32 9C32 9 15 28 15 39C15 48.4 22.6 56 32 56C41.4 56 49 48.4 49 39C49 28 32 9 32 9Z" fill={`url(#dbGr-${uid})`} />
          <path d="M23 39C23 44 26.8 48 31.5 48" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'coracao':
      return <HeartFavoriteColorIcon className={className} />;
    case 'dor':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="8" width="16" height="36" rx="8" fill="#FDBA74" />
          <circle cx="32" cy="45" r="11" fill="#F97316" />
          <rect x="29" y="18" width="6" height="24" rx="3" fill="#EA580C" />
          <circle cx="32" cy="45" r="6" fill="#DC2626" />
          <circle cx="29.5" cy="43" r="2" fill="#FFFFFF" fillOpacity="0.7" />
        </svg>
      );
    case 'colesterol':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 8L50 15V31C50 43.2 42.3 52.3 32 56C21.7 52.3 14 43.2 14 31V15L32 8Z" fill="#10B981" />
          <path d="M24 32.5L29.5 38L41 26.5" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ansiedade':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`anxGr-${uid}`} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <path d="M46 39.5C43.5 41 40.5 41.8 37.3 41.8C27.5 41.8 19.6 33.9 19.6 24.1C19.6 19.1 21.7 14.5 25.1 11.3C16.8 13.7 10.8 21.4 10.8 30.5C10.8 41.6 19.8 50.6 30.9 50.6C39.6 50.6 47 45 49.8 37.2C48.6 38.1 47.4 38.9 46 39.5Z" fill={`url(#anxGr-${uid})`} />
          <circle cx="45" cy="18" r="4" fill="#FBBF24" />
        </svg>
      );
    case 'estomago':
    default:
      return <CareHeartBottleIcon className={className} />;
  }
};
