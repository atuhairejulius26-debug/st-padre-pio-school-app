/// <reference types="vite/client" />

interface Window {
  stPadrePioDesktop?: {
    isDesktopApp: boolean;
    platform: string;
    loadDatabase: () => Promise<unknown>;
    saveDatabase: (data: unknown) => Promise<boolean>;
  };
  Capacitor?: {
    isNativePlatform?: () => boolean;
  };
}

