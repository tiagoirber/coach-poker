import { onRequest } from 'firebase-functions/v2/https';
import app from '../backend/app.js';

export const api = onRequest(
  // O Hosting corta o rewrite em 60s; o fetch da IA aborta em 55s (claude.js).
  // maxInstances é o teto de gasto: o rate limit por usuário vive na memória
  // de cada instância, então instâncias ilimitadas = limite ilimitado.
  { region: 'us-central1', memory: '256MiB', timeoutSeconds: 120, maxInstances: 3, secrets: ['CLAUDE_API_KEY'] },
  app
);
