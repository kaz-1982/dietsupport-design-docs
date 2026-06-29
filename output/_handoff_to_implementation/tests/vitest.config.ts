import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Domain/Application/UI の単体(UT-*)と受け入れ(AT-*)。サーバー API(UT-051〜063 / AT-015〜020)は pytest 側。
    include: ['unit/**/*.test.ts', 'acceptance/**/*.test.ts'],
    environment: 'node',
  },
});
