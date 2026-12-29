import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Gives every release an id (from its files' content hashes): in the page and in /version.json, so open tabs notice a new one (UpdateNotice.tsx). */
function buildId(): Plugin {
  let build = '';
  return {
    name: 'build-id', apply: 'build', enforce: 'post',
    transformIndexHtml: { order: 'post', handler(html, { bundle }) {
      build = createHash('sha256').update(Object.keys(bundle ?? {}).sort().join() + html).digest('hex').slice(0, 12);
      return html.replace('</title>', `</title>\n    <meta name="build" content="${build}" />`);
    } },
    generateBundle() { if (build) this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build }) }); },
  };
}

export default defineConfig({
  plugins: [react(), buildId()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: { manualChunks: { gsap: ['gsap', 'gsap/ScrollTrigger'], react: ['react', 'react-dom'] } },
    },
  },
});
