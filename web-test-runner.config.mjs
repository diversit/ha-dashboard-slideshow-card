import { esbuildPlugin } from '@web/dev-server-esbuild';

export default {
  nodeResolve: true,
  files: 'tests/**/*.test.ts',
  plugins: [
    esbuildPlugin({
      ts: true,
      target: 'esnext',
      loaders: { '.ts': 'ts' },
      tsconfig: './tsconfig.json',
    }),
  ],
  coverageConfig: {
    include: ['src/**/*.ts'],
  },
};