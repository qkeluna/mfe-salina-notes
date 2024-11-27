// <reference types="vitest" />

import { defineConfig as defineViteConfig, mergeConfig } from 'vite';
import { defineConfig as defineVitestConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import macrosPlugin from 'vite-plugin-babel-macros';
import tsconfigPaths from 'vite-tsconfig-paths';
import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import type { PluginOption } from 'vite';
import federation from '@originjs/vite-plugin-federation';

function reactVirtualized(): PluginOption {
  const WRONG_CODE = `import { bpfrpt_proptype_WindowScroller } from "../WindowScroller.js";`;

  return {
    name: 'my:react-virtualized',
    async configResolved() {
      const reactVirtualizedPath = path.dirname(
        fileURLToPath(import.meta.resolve('react-virtualized')),
      );

      const brokenFilePath = path.join(
        reactVirtualizedPath,
        '..', // back to dist
        'es',
        'WindowScroller',
        'utils',
        'onScroll.js',
      );
      const brokenCode = await readFile(brokenFilePath, 'utf-8');

      const fixedCode = brokenCode.replace(WRONG_CODE, '');
      await writeFile(brokenFilePath, fixedCode);
    },
  };
}

const vitestConfig = defineVitestConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.ts',
    coverage: {
      provider: 'istanbul',
      reporter: ['text'],
    },
  },
});

// https://vitejs.dev/config/
const viteConfig = defineViteConfig({
  base: '/notes',
  plugins: [
    react({ plugins: [['@swc/plugin-styled-components', {}]] }),
    tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized(),
    federation({
      name: 'notes',
      filename: 'remoteEntry.js',
      exposes: {
        './App': './src/App',
        './ActiveNotes': './src/components/customs/Notes/ActiveNoteCard',
        './NoteSortComponent':
          './src/components/customs/Notes/NoteSortComponent',
        './AllNotes': './src/components/customs/Notes/AllNotes',
        './NotesDashboard': './src/components/customs/Notes/NotesDashboard',
        // import NotesDashboard from '@/components/customs/Notes/NotesDashboard'; src\components\customs\Agents\DropdownSort\DropdownSort.tsx
        './QueryClientProvider': './src/providers/QueryClientProvider',
        './DropdownSort':
          './src/components/customs/Agents/DropdownSort/DropdownSort',
      },
      shared: {
        react: {
          requiredVersion: '^18.3.1', // Ensure the same version of React
        },
        'react-dom': {
          requiredVersion: '^18.3.1', // Ensure the same version of react-dom
        },
        zustand: {
          requiredVersion: '^4.4.6', // Ensure the same version of Zustand
        },
        'react-router-dom': {
          requiredVersion: '^6.16.0', // Ensure the same version of Zustand
        },
      },
    }),
  ],
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});

export default mergeConfig(viteConfig, vitestConfig);
