import type { RuntimeEnvironment } from '../config/runtimeConfig';
import type { MiranneServices } from './contracts';

export async function createServices(environment: RuntimeEnvironment): Promise<MiranneServices> {
  if (environment.profile === 'prod') {
    const { createHttpServices } = await import('./httpServices');
    return createHttpServices(environment);
  }
  const { createMockServices } = await import('./mockServices');
  return createMockServices(environment);
}
