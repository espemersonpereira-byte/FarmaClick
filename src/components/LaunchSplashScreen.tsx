import React, { useEffect, useState } from 'react';
import { CapsuleLogo } from './CapsuleLogo';

interface LaunchSplashScreenProps {
  onFinish: () => void;
  durationMs?: number;
}

export const LaunchSplashScreen: React.FC<LaunchSplashScreenProps> = ({
  onFinish,
  durationMs = 1350,
}) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgress(62), 180);
    const t2 = window.setTimeout(() => setProgress(94), 760);
    const t3 = window.setTimeout(() => setProgress(100), durationMs - 140);
    const done = window.setTimeout(() => onFinish(), durationMs);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(done);
    };
  }, [onFinish, durationMs]);

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center text-center space-y-5 max-w-xs w-full">
        <CapsuleLogo size="xl" animated />

        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            FarmaClick
          </h1>
        </div>

        {/* Short smooth loading indicator */}
        <div className="w-44 space-y-2 pt-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Carregando...
          </p>
        </div>
      </div>
    </div>
  );
};
