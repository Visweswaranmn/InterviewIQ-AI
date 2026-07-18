import { authHandlers } from './auth';

/** Aggregated MSW handlers. Future feature modules append their handlers here. */
export const handlers = [...authHandlers];
