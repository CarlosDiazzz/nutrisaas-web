import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

const SOLO_CONFIG_ENV = "MemberExpression[object.meta.name='import'][property.name='env']";

export default [
  { ignores: ['dist', 'node_modules', 'coverage'] },
  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
    settings: { react: { version: 'detect' } },
    plugins: { import: importPlugin },
    rules: {
      'no-console': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'react/prop-types': 'off',
      'react/no-danger': 'error',
      'import/no-duplicates': 'error',
      'import/no-cycle': 'error',
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          'newlines-between': 'always',
        },
      ],
      // Reglas de CONVENCIONES.md hechas verificables por el linter.
      'no-restricted-syntax': [
        'error',
        {
          selector: SOLO_CONFIG_ENV,
          message: 'Lee las variables de entorno solo desde config/env.js.',
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'localStorage', message: 'El token vive solo en memoria.' },
        { name: 'sessionStorage', message: 'El token vive solo en memoria.' },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'axios', message: 'Usa httpClient desde un servicio (api/httpClient.js).' },
          ],
        },
      ],
    },
  },
  {
    // Único lugar donde se permite Axios y la lectura de import.meta.env.
    files: ['src/api/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['src/config/env.js'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    files: ['scripts/**'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ['*.config.js'],
    languageOptions: { globals: globals.node },
  },
  prettier,
];
