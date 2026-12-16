import React from 'react';
import { Medication } from '../data/medications';

interface CapsuleLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

export const CapsuleLogo: React.FC<CapsuleLogoProps> = ({
  size = 'md',
  animated = false,
  className = ''
}) => {
  const dimensions = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20'
  }[size];

  return (
    <div
      className={`inline-flex items-center justify-center select-none shrink-0 ${dimensions} ${
        animated ? 'animate-[capsuleFloat_4.2s_ease-in-out_infinite]' : ''
      } ${className}`}
    >
      {animated && (
        <style>{`
          @keyframes capsuleFloat {
            0%, 100% {
              transform: translateY(0px) rotate(-3deg);
            }
            50% {
              transform: translateY(-7px) rotate(4deg);
            }
          }
        `}</style>
      )}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xs"
        aria-label="FarmaClick Cápsula"
      >
        <defs>
          {/* Soft Coral Red Gradient for upper half */}
          <linearGradient id="fcCoralGrad" x1="16" y1="8" x2="48" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="40%" stopColor="#F87171" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>

          {/* Soft Amber Yellow Gradient for lower half */}
          <linearGradient id="fcAmberGrad" x1="16" y1="32" x2="48" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="45%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>

          {/* Subtle Inner Highlight */}
          <linearGradient id="fcShineGrad" x1="23" y1="10" x2="23" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Capsule Group Tilted 45 Degrees */}
        <g transform="rotate(45 32 32)">
          {/* Upper Half: Soft Coral Red */}
          <path
            d="M20 20C20 13.3726 25.3726 8 32 8C38.6274 8 44 13.3726 44 20V32H20V20Z"
            fill="url(#fcCoralGrad)"
          />

          {/* Lower Half: Soft Amber Yellow */}
          <path
            d="M20 32H44V44C44 50.6274 38.6274 56 32 56C25.3726 56 20 50.6274 20 44V32Z"
            fill="url(#fcAmberGrad)"
          />

          {/* Center Capsule Seam / Band */}
          <line
            x1="20"
            y1="32"
            x2="44"
            y2="32"
            stroke="#FFFFFF"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />

          {/* Glossy Left Highlight Reflection */}
          <rect
            x="23.5"
            y="12"
            width="3.5"
            height="39"
            rx="1.75"
            fill="url(#fcShineGrad)"
          />

          {/* Crisp Outer Capsule Rim */}
          <rect
            x="20"
            y="8"
            width="24"
            height="48"
            rx="12"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        </g>
      </svg>
    </div>
  );
};

export interface RealisticTarjaBadge {
  label:
    | 'Tarja Preta'
    | 'Tarja Vermelha (Retém)'
    | 'Tarja Vermelha'
    | 'Sem Tarja / MIP'
    | 'Confira a bula';
  className: string;
}

/**
 * Returns the accurate regulatory tarja badge for any medication.
 * Never marks generics as "Tarja Amarela" (the yellow band on Brazilian generics is only the "G" identifier)
 * and never invents a tarja when the regulatory status is uncertain ("Confira a bula").
 */
export function getRealisticTarjaBadge(med: Medication): RealisticTarjaBadge {
  if (med.tarja === 'Preta') {
    return {
      label: 'Tarja Preta',
      className: 'bg-zinc-900 text-white font-semibold',
    };
  }
  if (med.tarja === 'Vermelha (Retém Receita)') {
    return {
      label: 'Tarja Vermelha (Retém)',
      className: 'bg-red-700 text-white font-semibold',
    };
  }
  if (med.tarja === 'Vermelha') {
    return {
      label: 'Tarja Vermelha',
      className: 'bg-red-600 text-white font-semibold',
    };
  }
  if (med.tarja === 'Livre') {
    return {
      label: 'Sem Tarja / MIP',
      className:
        'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold',
    };
  }
  return {
    label: 'Confira a bula',
    className:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-semibold',
  };
}

const RECENT_MEDS_KEY = 'farmaclick_recent_consulted_meds';
const RECENT_MEDS_CLEARED_KEY = 'farmaclick_recent_consulted_cleared';

const DEFAULT_RECENT_NAMES = [
  'Dipirona Monoidratada',
  'Amoxicilina + Clavulanato de Potássio',
  'CLORETO DE SÓDIO 0,9%'
];

export function getRecentConsultedMedications(allMeds: Medication[]): Medication[] {
  try {
    const isCleared = localStorage.getItem(RECENT_MEDS_CLEARED_KEY) === 'true';
    const raw = localStorage.getItem(RECENT_MEDS_KEY);
    if (raw) {
      const idsOrNames: string[] = JSON.parse(raw);
      if (Array.isArray(idsOrNames) && idsOrNames.length > 0) {
        const found: Medication[] = [];
        for (const token of idsOrNames) {
          const match = allMeds.find(
            (m) => m.id === token || m.name.toLowerCase() === token.toLowerCase()
          );
          if (match && !found.some((f) => f.id === match.id)) {
            found.push(match);
          }
          if (found.length >= 4) break;
        }
        if (found.length > 0) return found;
      }
    }
    if (isCleared) return [];
  } catch {
    // ignore storage errors
  }

  // Fallback initial examples requested: Dipirona Monoidratada, Amoxicilina + Clavulanato, Cloreto de Sódio 0,9%
  const defaults: Medication[] = [];
  for (const target of DEFAULT_RECENT_NAMES) {
    const match = allMeds.find(
      (m) =>
        m.name.toLowerCase().includes(target.toLowerCase()) ||
        target.toLowerCase().includes(m.name.toLowerCase())
    );
    if (match && !defaults.some((d) => d.id === match.id)) {
      defaults.push(match);
    }
  }
  return defaults.slice(0, 4);
}

export function recordRecentConsultedMedication(med: Medication): void {
  if (!med || !med.name) return;
  try {
    localStorage.removeItem(RECENT_MEDS_CLEARED_KEY);
    const raw = localStorage.getItem(RECENT_MEDS_KEY);
    const existing: string[] = raw ? JSON.parse(raw) : DEFAULT_RECENT_NAMES;
    const list = Array.isArray(existing) ? existing : [];
    const filtered = list.filter(
      (item) => item !== med.id && item.toLowerCase() !== med.name.toLowerCase()
    );
    const next = [med.name, ...filtered].slice(0, 4);
    localStorage.setItem(RECENT_MEDS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function clearRecentConsultedMedications(): void {
  try {
    localStorage.removeItem(RECENT_MEDS_KEY);
    localStorage.setItem(RECENT_MEDS_CLEARED_KEY, 'true');
  } catch {
    // ignore
  }
}
