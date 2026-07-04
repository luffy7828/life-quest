// Storage Context for dependency injection

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { IStorageProvider } from '../../core/interfaces';
import { SupabaseStorageProvider } from '../../infrastructure/storage/supabase-provider';

interface StorageContextType {
  storage: IStorageProvider | null;
  isLoading: boolean;
  error: Error | null;
}

const StorageContext = createContext<StorageContextType>({
  storage: null,
  isLoading: true,
  error: null,
});

export function StorageProvider({ children }: { children: ReactNode }) {
  const [storage, setStorage] = useState<IStorageProvider | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const initializeStorage = async () => {
      try {
        const provider = new SupabaseStorageProvider();
        await provider.initialize({
          url: import.meta.env.VITE_SUPABASE_URL,
          anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        });
        setStorage(provider);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to initialize storage'));
      } finally {
        setIsLoading(false);
      }
    };

    initializeStorage();
  }, []);

  return (
    <StorageContext.Provider value={{ storage, isLoading, error }}>
      {children}
    </StorageContext.Provider>
  );
}

export function useStorage() {
  const context = useContext(StorageContext);
  if (!context) {
    throw new Error('useStorage must be used within a StorageProvider');
  }
  return context;
}
