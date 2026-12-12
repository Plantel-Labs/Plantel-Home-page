import { TRACKING_ENABLED } from './config.js';

// O módulo de rastreamento só entra na página quando o controle central está ativo.
if (TRACKING_ENABLED) import('./tracking.js');
