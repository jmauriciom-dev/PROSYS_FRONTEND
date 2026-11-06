import { isDevMode } from '@angular/core';

export const API_CONFIG = {
  // Si está en modo desarrollo usa localhost, si está en producción usa Render
  baseUrl: isDevMode() 
    ? 'http://127.0.0.1:8000' 
    : 'https://prosys-backend.onrender.com',
    
} as const;