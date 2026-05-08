import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SavedItem {
  id: string;
  title: string;
  pdfUrl: string;
  postedOn: string;
  savedAt: number;
}

interface SavedContextType {
  savedItems: SavedItem[];
  saveItem: (item: any) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  isItemSaved: (url: string) => boolean;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export const SavedProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);

  // Load saved items on mount
  useEffect(() => {
    const loadSaved = async () => {
      try {
        const stored = await AsyncStorage.getItem('@saved_circulars');
        if (stored) setSavedItems(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load saved circulars:', e);
      }
    };
    loadSaved();
  }, []);

  // Save to storage whenever state changes
  const persistSaved = async (items: SavedItem[]) => {
    try {
      await AsyncStorage.setItem('@saved_circulars', JSON.stringify(items));
    } catch (e) {
      console.error('Failed to persist saved circulars:', e);
    }
  };

  const saveItem = useCallback(async (item: any) => {
    const newItem: SavedItem = {
      id: `saved_${Date.now()}`,
      title: item.title,
      pdfUrl: item.pdfUrl,
      postedOn: item.postedOn,
      savedAt: Date.now(),
    };
    
    setSavedItems(prev => {
      const updated = [newItem, ...prev];
      persistSaved(updated);
      return updated;
    });
  }, []);

  const removeItem = useCallback(async (id: string) => {
    setSavedItems(prev => {
      const updated = prev.filter(i => i.id !== id);
      persistSaved(updated);
      return updated;
    });
  }, []);

  const isItemSaved = useCallback((url: string) => {
    return savedItems.some(i => i.pdfUrl === url);
  }, [savedItems]);

  return (
    <SavedContext.Provider value={{ savedItems, saveItem, removeItem, isItemSaved }}>
      {children}
    </SavedContext.Provider>
  );
};

export const useSaved = () => {
  const context = useContext(SavedContext);
  if (!context) throw new Error('useSaved must be used within a SavedProvider');
  return context;
};
