import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// The desktop shell is only wired up when Electron is actually installed and we
// are not building the marketing/web bundle. `build:web` produces a plain SPA.
const withElectron = process.env.SLACKER_TARGET !== 'web';

// The shipped version comes from package.json so the About tab can never
// disagree with the binary it is running inside.
const appVersion = JSON.parse(
  readFileSync(path.resolve(dirname, 'package.json'), 'utf8'),
).version as string;

/** Where the marketing site — and therefore the sign-in flow — is served from. */
const DEFAULT_SITE_URL = 'https://slacker-prod.vercel.app';

export default defineConfig(({ command, mode }) => {
  /*
   * The main process needs two of the renderer's URLs.
   *
   * Sign-in starts in the app and finishes in the browser, so `electron/auth.ts`
   * has to know both where to send people and where to redeem the code they
   * come back with. `import.meta.env` is a renderer-only substitution — vite
   * does not apply it to the nested main-process build — so the values are read
   * here and injected as real constants. Leaving that to chance is how the main
   * process ends up pointing at localhost inside a shipped .app.
   */
  const env = loadEnv(mode, dirname, 'VITE_');
  const mainDefine = {
    __APP_VERSION__: JSON.stringify(appVersion),
    __API_URL__: JSON.stringify(env['VITE_API_URL'] ?? ''),
    __SITE_URL__: JSON.stringify(env['VITE_SITE_URL'] || DEFAULT_SITE_URL),
  };

  return {
    base: command === 'build' ? './' : '/',
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __SITE_URL__: JSON.stringify(env['VITE_SITE_URL'] || DEFAULT_SITE_URL),
    },
    plugins: [
      react(),
      ...(withElectron
        ? [
            electron([
              {
                entry: 'electron/main.ts',
                vite: {
                  define: mainDefine,
                  build: {
                    outDir: 'dist-electron',
                    rollupOptions: {
                      external: ['electron'],
                      output: { entryFileNames: 'main.js', format: 'es' },
                    },
                  },
                },
              },
              {
                entry: 'electron/preload.ts',
                onstart: ({ reload }) => reload(),
                vite: {
                  build: {
                    outDir: 'dist-electron',
                    rollupOptions: {
                      external: ['electron'],
                      // Electron only loads an ESM preload when it ends in .mjs,
                      // and windows.ts points at exactly this filename.
                      output: { entryFileNames: 'preload.mjs', format: 'es' },
                    },
                  },
                },
              },
            ]),
            renderer(),
          ]
        : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(dirname, 'src'),
        '@shared': path.resolve(dirname, 'shared'),
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      /*
       * Maps ship with the desktop build and not with the public site.
       *
       * In the packaged app they are the only way to read a stack trace from a
       * customer's machine, and nobody can fetch them off a local file:// bundle.
       * On the web they would publish the full source of a private repo, and cost
       * 2.2MB of deploy for the privilege.
       */
      sourcemap: withElectron,
      rollupOptions: {
        // Two real HTML entries. The overlay is its own document rather than a
        // route, so the overlay window never has to boot the full app shell.
        input: {
          main: path.resolve(dirname, 'index.html'),
          overlay: path.resolve(dirname, 'overlay.html'),
        },
      },
    },
    server: { port: 5173, strictPort: true },
  };
});
