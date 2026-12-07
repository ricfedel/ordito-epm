import { defineConfig } from 'vite';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const qui = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// Dove sta davvero Nucleo: preso da una cartella (`file:`) è fuori dall'app, e Vite ne servirebbe i file solo così.
const nucleo = realpathSync(qui('./node_modules/nucleo'));
// Le librerie di Ordito, dal repository accanto.
const base = realpathSync(qui('./node_modules/ordito-base-ui'));
const dati = realpathSync(qui('./node_modules/ordito-dati-ui'));

export default defineConfig({
  resolve: {
    alias: [{ find: /^@gen\/(.*)$/, replacement: qui('./src/gen/$1') }],
  },
  server: {
    // Le porte di Ordito vanno da 4207 a 4213: EPM sta sulla 4220, il suo server sulla 8110.
    port: 4220,
    strictPort: true,
    fs: { allow: [qui('.'), nucleo, base, dati] },
    // Il server di sviluppo inoltra /api al backend. L'Origin del browser si toglie: attraverso il proxy la
    // richiesta è della stessa origine, e il CORS del backend la rifiuterebbe.
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8110',
        configure: (proxy) => proxy.on('proxyReq', (richiesta) => richiesta.removeHeader('origin')),
      },
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.ts'],
    setupFiles: ['nucleo/test-setup'],
  },
});
