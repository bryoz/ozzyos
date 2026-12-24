import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts', 'provider/index': 'src/provider/index.tsx', 'button/index': 'src/button/index.tsx', 'link/index': 'src/link/index.tsx', 'text/index': 'src/text/index.tsx', 'text-field/index': 'src/text-field/index.tsx', 'text-area/index': 'src/text-area/index.tsx', 'checkbox/index': 'src/checkbox/index.tsx', 'radio/index': 'src/radio/index.tsx', 'switch/index': 'src/switch/index.tsx', 'select/index': 'src/select/index.tsx', 'form/index': 'src/form/index.tsx', 'dialog/index': 'src/dialog/index.tsx', 'tabs/index': 'src/tabs/index.tsx', 'icon/index': 'src/icon/index.tsx', 'badge/index': 'src/badge/index.tsx', 'alert/index': 'src/alert/index.tsx', 'tooltip/index': 'src/tooltip/index.tsx', 'menu/index': 'src/menu/index.tsx', 'disclosure/index': 'src/disclosure/index.tsx', 'card/index': 'src/card/index.tsx', 'post-preview/index': 'src/post-preview/index.tsx', 'blog/index': 'src/blog/index.ts' },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: true,
  treeshake: true,
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  // Components use hooks/events: mark output as client components for Next.js App Router.
  onSuccess: 'node scripts/use-client.mjs',
});
