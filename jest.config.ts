import type { Config } from 'jest'

const config: Config = {
  preset:      'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',  // resolve o alias @/
  },
  testMatch: [
    '**/__tests__/**/*.test.ts',
    '**/__tests__/**/*.test.tsx',
  ],
  collectCoverageFrom: [
    'lib/**/*.ts',
    'server/**/*.ts',
    'app/api/**/*.ts',
    '!**/*.d.ts',
  ],
}

export default config