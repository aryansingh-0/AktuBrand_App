import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import EliteModal from '../components/ui/EliteModal';

interface UIContextType {
  showOfflineModal: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [offlineVisible, setOfflineVisible] = useState(false);

  const showOfflineModal = useCallback(() => {
    setOfflineVisible(true);
  }, []);

  return (
    <UIContext.Provider value={{ showOfflineModal }}>
      {children}
      <EliteModal
        visible={offlineVisible}
        title="No Connection"
        message="It seems you're offline. Please check your internet connection to access academic records and sync data."
        type="warning"
        confirmText="RETRY"
        onConfirm={() => setOfflineVisible(false)}
        onClose={() => setOfflineVisible(false)}
        icon="wifi-outline"
      />
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};

// 🛡️ Global helper to trigger modal from non-component files (like API services)
let showOfflineGlobal: (() => void) | null = null;
export const setGlobalOfflineHandler = (handler: () => void) => {
  showOfflineGlobal = handler;
};
export const triggerGlobalOfflineModal = () => {
  if (showOfflineGlobal) showOfflineGlobal();
};
