// AI Context for dependency injection

import { createContext, useContext, useState, ReactNode } from 'react';
import type { IAIProvider, AIProviderConfig } from '../../core/interfaces';
import { OpenAIProvider } from '../../infrastructure/ai/openai-provider';

interface AIContextType {
  ai: IAIProvider | null;
  isLoading: boolean;
  error: Error | null;
  configureAI: (config: AIProviderConfig) => Promise<void>;
}

const AIContext = createContext<AIContextType>({
  ai: null,
  isLoading: false,
  error: null,
  configureAI: async () => {},
});

export function AIProvider({ children }: { children: ReactNode }) {
  const [ai, setAI] = useState<IAIProvider | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const configureAI = async (config: AIProviderConfig) => {
    setIsLoading(true);
    setError(null);
    try {
      const provider = new OpenAIProvider();
      await provider.initialize(config);
      setAI(provider);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to initialize AI provider'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AIContext.Provider value={{ ai, isLoading, error, configureAI }}>
      {children}
    </AIContext.Provider>
  );
}

export function useAI() {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
}
