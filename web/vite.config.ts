import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'xilvoraink';
const githubPagesBase = repoName.endsWith('.github.io') ? '/' : `/${repoName}/`;

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? githubPagesBase : '/',
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
