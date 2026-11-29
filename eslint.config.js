import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';

/** Apply the same checks to the runtime, validation tools, and tests. */
export default defineConfig([
  globalIgnores(['.npm-cache/**', 'coverage/**']),
  js.configs.recommended,
  {
    rules: {
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
]);
