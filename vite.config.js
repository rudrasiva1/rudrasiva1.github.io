import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: './', // relative paths, so the site also works in a subfolder such as GitHub Pages
  // The preview is a single file, so its 3D code can't be split out.
  build: process.env.VITE_PREVIEW === '1' && !process.argv.includes('--ssr')
    ? { rolldownOptions: { output: { codeSplitting: false } } }
    : { chunkSizeWarningLimit: 900 },
})
