import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

const client = ['client/src/**/*.{js,jsx}'];

export default [
  { ignores: ['**/dist/', '**/node_modules/'] },
  js.configs.recommended,
  { files: ['server/**/*.js', 'shared/**/*.js', '*.js', 'client/*.js'], languageOptions: { globals: globals.node } },
  { files: client, ...react.configs.flat.recommended },
  { files: client, ...react.configs.flat['jsx-runtime'] },
  { files: client, ...reactHooks.configs.flat.recommended },
  {
    files: client,
    languageOptions: { globals: globals.browser },
    settings: { react: { version: '19' } },
    rules: { 'react/prop-types': 'off', 'react/display-name': 'off', 'react/no-unescaped-entities': 'off' },
  },
];
