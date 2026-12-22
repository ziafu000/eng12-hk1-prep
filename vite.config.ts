import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/eng12-hk1-prep/',
  plugins: [react(), tailwindcss()],
});
