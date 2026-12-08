import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the app from /<repo-name>/
export default defineConfig({
  base: process.env.VITE_BASE ?? '/christmas-auction/',
  plugins: [react()],
});
