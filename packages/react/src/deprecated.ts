// Bundlers replace process.env.NODE_ENV; declared here so the package needs no Node types.
declare const process: { env?: { NODE_ENV?: string } } | undefined;

const warned = new Set<string>();

/**
 * Warns once, in development only, that a deprecated prop is in use. Every `@deprecated` prop calls this,
 * with the same "Removed in x.y.z" as its JSDoc. Bundlers drop it from production builds.
 */
export function warnDeprecated(key: string, message: string): void {
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') return;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[@ozzyos/react] ${message}`);
}
