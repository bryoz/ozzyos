import remarkGfm from 'remark-gfm';

/** @type {import('@storybook/react-vite').StorybookConfig} */
export default {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(js|jsx|ts|tsx)', '../../../packages/react/src/**/*.stories.@(ts|tsx)'],
  addons: [
    // remark-gfm: MDX needs it for tables, task lists and strikethrough.
    { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    '@storybook/addon-a11y', '@storybook/addon-themes', '@storybook/addon-vitest'],
  framework: { name: '@storybook/react-vite', options: {} },
  // Use the automatic JSX runtime everywhere (stories outside this app, .storybook/*.jsx).
  viteFinal: (config) => ({ ...config, esbuild: { ...config.esbuild, jsx: 'automatic' } }),
};
