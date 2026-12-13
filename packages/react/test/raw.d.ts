declare module '*?raw' {
  const content: string;
  export default content;
}

// Vite's import.meta.glob, used by tests to read component sources.
interface ImportMeta {
  glob(pattern: string, options: { query: '?raw'; import: 'default'; eager: true }): Record<string, unknown>;
}
