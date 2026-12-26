import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');

          if (normalized.includes('/node_modules/')) {
            if (
              /\/node_modules\/(?:react|react-dom|scheduler|react-router|react-router-dom|@remix-run\/router|cookie|set-cookie-parser|zustand)\//.test(
                normalized,
              )
            ) {
              return 'vendor-react';
            }
            if (/\/node_modules\/(?:framer-motion|motion-dom|motion-utils)\//.test(normalized)) {
              return 'vendor-motion';
            }
            if (
              /\/node_modules\/(?:d3-[^/]+|internmap|delaunator|robust-predicates|victory-vendor)\//.test(
                normalized,
              )
            ) {
              return 'vendor-d3';
            }
            if (
              /\/node_modules\/(?:recharts|react-redux|@reduxjs\/toolkit|immer|reselect|use-sync-external-store|decimal\.js-light|eventemitter3|es-toolkit|clsx|tiny-invariant)\//.test(
                normalized,
              )
            ) {
              return 'vendor-charts';
            }
            if (/\/node_modules\/lucide-react\//.test(normalized)) {
              return 'vendor-icons';
            }
            if (/\/node_modules\/(?:zod|react-hook-form|@hookform\/resolvers)\//.test(normalized)) {
              return 'vendor-forms';
            }
          }

          if (normalized.includes('/web/src/data/') || normalized.includes('/src/data/')) {
            if (/\/data\/(?:articles|journals|specialIssues)\.ts$/.test(normalized)) {
              return 'data-journals-articles';
            }
            if (/\/data\/(?:books|collections|proceedings)\.ts$/.test(normalized)) {
              return 'data-books-proceedings';
            }
            if (/\/data\/(?:proposalSeeds|proposalGuidelines)\.ts$/.test(normalized)) {
              return 'data-proposals';
            }
          }

          return undefined;
        },
      },
    },
  },
});
