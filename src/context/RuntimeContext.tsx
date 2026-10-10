import { createContext, useContext, type ReactNode } from 'react';
import type { RuntimeEnvironment } from '../config/runtimeConfig';
import type { MiranneServices } from '../services/contracts';

interface RuntimeValue { environment: RuntimeEnvironment; services: MiranneServices }
const RuntimeContext = createContext<RuntimeValue | null>(null);

export function RuntimeProvider({ value, children }: { value: RuntimeValue; children: ReactNode }) {
  return <RuntimeContext.Provider value={value}>{children}</RuntimeContext.Provider>;
}

export function useRuntime(): RuntimeValue {
  const value = useContext(RuntimeContext);
  if (!value) throw new Error('useRuntime must be used inside RuntimeProvider');
  return value;
}
