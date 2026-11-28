import js from '@eslint/js';
import tseslint from 'typescript-eslint';

// Packages that must stay deterministic and framework-free (see docs/adr/0003).
const PURE = ['packages/combat-engine/src/**/*.ts', 'packages/dungeon-gen/src/**/*.ts'];

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '.turbo/**', 'playwright-report/**', 'test-results/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    files: PURE,
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['phaser', 'react', 'react-dom', 'colyseus*', 'node:*', 'fs', 'path'], message: 'Simulation packages must be framework-free and I/O-free.' }],
      }],
      'no-restricted-globals': ['error', 'window', 'document', 'setTimeout', 'setInterval', 'performance', 'Date'],
      'no-restricted-properties': ['error',
        { object: 'Math', property: 'random', message: 'Use the seeded RNG.' },
        { object: 'Date', property: 'now', message: 'No wall clock in the simulation.' },
      ],
    },
  },
);
