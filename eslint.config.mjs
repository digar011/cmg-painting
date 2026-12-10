import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

// Flat config (ESLint 9). `next lint` was removed in Next.js 16; this keeps the
// same rule set the old .eslintrc.json used ("next/core-web-vitals").
export default defineConfig([
  ...nextVitals,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'node_modules/**',
    'playwright-report/**',
    'test-results/**',
    '.vercel/**',
    '.taste-skill/**',
    'next-env.d.ts',
  ]),
]);
