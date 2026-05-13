import React, { createContext, useContext, useState, ReactNode } from 'react';

interface HeaderConfig {
  title?: string;
  subtitle?: string;
  isResultView?: boolean;
  rollNo?: string;
  isFromCache?: boolean;
  cacheDate?: string | null;
  onBack?: () => void;
  onPrint?: () => void;
  onRefresh?: () => void;
  showBack?: boolean;
  hidden?: boolean;
  tabBarVisible?: boolean;
  backIcon?: any;
}


interface HeaderContextType {
  config: HeaderConfig;
  setHeaderConfig: (config: HeaderConfig) => void;
  resetHeader: () => void;
}

const defaultHeader: HeaderConfig = {
  title: 'AKTU APP',
  isResultView: false,
  showBack: false,
  hidden: false,
  tabBarVisible: true,
};

const HeaderContext = createContext<HeaderContextType | undefined>(undefined);

export function HeaderProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<HeaderConfig>(defaultHeader);

  const setHeaderConfig = React.useCallback((newConfig: HeaderConfig) => {
    setConfig(prev => {
      // If a title is provided, ensure 'hidden' is explicitly handled (defaults to false if missing)
      const merged = { ...prev, ...newConfig };
      if (newConfig.title !== undefined && newConfig.hidden === undefined) {
        merged.hidden = false;
      }
      
      // If we are resetting visibility or setting it, ensure it's captured
      if (newConfig.tabBarVisible !== undefined) {
        merged.tabBarVisible = newConfig.tabBarVisible;
      }

      // Deep-ish comparison to prevent loops
      const hasChanged = Object.keys(merged).some(
        key => (merged as any)[key] !== (prev as any)[key]
      );
      if (!hasChanged) return prev;
      return merged;
    });
  }, []);

  const resetHeader = React.useCallback(() => setConfig(defaultHeader), []);

  const value = React.useMemo(() => ({ config, setHeaderConfig, resetHeader }), [config, setHeaderConfig, resetHeader]);

  return (
    <HeaderContext.Provider value={value}>
      {children}
    </HeaderContext.Provider>
  );
}

export function useHeader() {
  const context = useContext(HeaderContext);
  if (context === undefined) {
    throw new Error('useHeader must be used within a HeaderProvider');
  }
  return context;
}
