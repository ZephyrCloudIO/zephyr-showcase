import callstack from '@callstack/eslint-config/react-native.flat.js';
import barrelFiles from 'eslint-plugin-barrel-files';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

export default [
  {
    ignores: ['android/**', 'ios/**', 'build/**', 'dist/**', 'lib/**'],
  },
  ...callstack,
  {
    plugins: {
      'barrel-files': barrelFiles,
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            // Side effect imports
            ['^\\u0000'],
            // React, React Native imports
            ['^react$', '^react-native$'],
            // Packages import
            ['^@?\\w'],
            // Anything not matched in another group.
            ['^'],
            // Relative imports.
            ['^\\.'],
          ],
        },
      ],
      'simple-import-sort/exports': 'error',
      // simple-import-sort sets the import order.
      'import/order': 'off',
      'prettier/prettier': 'error',
      'react-native/no-raw-text': 'off',
      'import/no-extraneous-dependencies': 'off',
      'barrel-files/avoid-re-export-all': 'error',
      'react-native-a11y/has-valid-accessibility-ignores-invert-colors': 'off',
    },
  },
  {
    files: ['**/*.mjs'],
    rules: {
      // The resolver does not read the "exports" field of ESM-only packages.
      'import/no-unresolved': 'off',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-shadow': ['error'],
      'no-shadow': 'off',
      'no-undef': 'off',
    },
  },
];
