// @ts-check
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

/** @type {import('prettier').Config} */
const config = {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  overrides: [
    {
      files: [
        '**/node_modules/**',
        '**/dist/**',
        '**/coverage/**',
        '**/temp/**',
        '**/.changeset/**',
        '**/.idea/**',
        '**/.output/**',

        // root directory
        'output/**',

        '**/CHANGELOG*.md',
        '**/LICENSE*',
        '**/__snapshots__',
        '**/pnpm-lock.yaml',
      ],
      options: {
        requirePragma: true,
      },
    },
  ],
  plugins: [require.resolve('@prettier/plugin-oxc')],
}

export default config
