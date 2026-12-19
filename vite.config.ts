import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  publicDir: isSsrBuild ? false : 'public',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    license: isSsrBuild ? false : { fileName: 'third-party-licenses.txt' },
    ...(isSsrBuild && { rolldownOptions: { output: { entryFileNames: 'render.mjs' } } }),
  },
}))
