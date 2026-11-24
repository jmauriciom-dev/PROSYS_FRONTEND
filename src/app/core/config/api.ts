import { isDevMode } from '@angular/core';

export const API_CONFIG = {
  baseUrl: isDevMode()
    ? 'http://127.0.0.1:8000'
    : 'https://prosys-backend.onrender.com',
} as const;
