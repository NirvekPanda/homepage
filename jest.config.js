// react-markdown and the unified/remark packages under it ship only as ES
// modules, so they go through the SWC transform like our own code; the rest of
// node_modules is left alone.
const ESM_PACKAGES = [
  'react-markdown', 'remark-.*', 'unified', 'bail', 'ccount', 'character-.*',
  'comma-separated-tokens', 'decode-named-character-reference', 'devlop',
  'estree-util-.*', 'hast-util-.*', 'html-url-attributes', 'is-alphabetical',
  'is-alphanumerical', 'is-decimal', 'is-hexadecimal', 'is-plain-obj',
  'longest-streak', 'mdast-util-.*', 'micromark.*', 'parse-entities',
  'property-information', 'space-separated-tokens', 'stringify-entities',
  'trim-lines', 'trough', 'unist-util-.*', 'vfile.*', 'zwitch', '@ungap/structured-clone',
  'escape-string-regexp',
]
const transformIgnorePatterns = [`/node_modules/(?!(${ESM_PACKAGES.join('|')})/)`]

module.exports = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
  transformIgnorePatterns,
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/**/*.d.ts',
    '!src/**/index.js',
  ],
  transform: {
    '^.+\\.(js|jsx)$': ['@swc/jest'],
  },
  moduleFileExtensions: ['js', 'jsx', 'json'],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx}',
  ],
  projects: [
    {
      displayName: 'unit',
      testMatch: ['<rootDir>/src/**/__tests__/unit/**/*.{js,jsx}'],
      testEnvironment: 'jsdom',
      setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
      transform: {
        '^.+\\.(js|jsx)$': ['@swc/jest'],
      },
      transformIgnorePatterns,
    },
    {
      displayName: 'integration',
      testMatch: ['<rootDir>/src/**/__tests__/integration/**/*.{js,jsx}'],
      testEnvironment: 'jsdom',
      setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
      transform: {
        '^.+\\.(js|jsx)$': ['@swc/jest'],
      },
      transformIgnorePatterns,
    },
    {
      displayName: 'e2e',
      testMatch: ['<rootDir>/src/**/__tests__/e2e/**/*.{js,jsx}'],
      testEnvironment: 'node',
      transform: {
        '^.+\\.(js|jsx)$': ['@swc/jest'],
      },
      transformIgnorePatterns,
    },
  ],
}
