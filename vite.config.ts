import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// The build is one self-contained dist/index.html (scripts, styles, fonts and
// images inlined) so it works offline, straight from the file system.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
})
