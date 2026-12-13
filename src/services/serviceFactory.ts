import type { RuntimeEnvironment } from '../config/runtimeConfig';
import type { MiranneServices } from './contracts';

export async function createServices(environment: RuntimeEnvironment): Promise<MiranneServices> {
  const { createHttpServices } = await import('./httpServices');
  return createHttpServices(environment);
}
