import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { BilingualStrings } from '../../i18n/translations';

interface OfflineIndicatorProps {
  strings: BilingualStrings;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ strings }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-lg lg:bottom-6 lg:left-auto lg:right-6"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>{strings.common.offlineBanner}</span>
    </div>
  );
};
