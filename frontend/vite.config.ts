// Fix: The reference to 'node' types is removed as @types/node is not available
// in this project's environment, causing a compilation error.
// /// <reference types="node" />

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(() => {

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve((process as any).cwd(), './'),
      },
    },
    server: {
      proxy: {
        // Proxy /onecompiler/* → https://api.onecompiler.com/* to avoid CORS
        '/onecompiler': {
          target: 'https://api.onecompiler.com',
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/onecompiler/, ''),
        },
      },
    },
  }
})
