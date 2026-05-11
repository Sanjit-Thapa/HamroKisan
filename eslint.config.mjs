// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // Ignore files
  {
    ignores: ['eslint.config.mjs', 'dist/**', 'node_modules/**', '.next/**', 'coverage/**'],
  },

  // Base ESLint recommended rules
  eslint.configs.recommended,

  // TypeScript recommended + type-checked rules
  ...tseslint.configs.recommendedTypeChecked,

  // Prettier integration (last to override formatting rules)
  eslintPluginPrettierRecommended,

  // Main config
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        // Most important fix: explicitly point to a lint-specific tsconfig
        project: './tsconfig.eslint.json',
      },
      sourceType: 'module', // modern ESM style (better for NestJS)
    },
  },

  // Custom rules – loosen the unsafe ones that cause false positives in NestJS
  {
    rules: {
      // These three often false-positive on third-party libs like @nestjs/config, passport, etc.
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',

      // Other common adjustments for NestJS
      '@typescript-eslint/no-explicit-any': 'off',           // already off in your config
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/require-await': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],

      // Prettier
      'prettier/prettier': ['error', { endOfLine: 'auto' }],

      // Optional: force consistent imports (good for NestJS)
      'import/order': ['warn', { 'newlines-between': 'always' }],
    },
  }
);