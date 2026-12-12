import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { I18nProvider, RouterProvider } from 'react-aria-components';
import { enMessages, type OzMessages } from './messages.js';

export type { OzMessages } from './messages.js';
export { builtInWords, enMessages } from './messages.js';

const MessagesContext = createContext<OzMessages>(enMessages);

export type OzProviderProps = {
  /** A BCP 47 locale, such as "fr-FR". Passed to React Aria, so its own words, number and date formats and keyboard direction follow it. Leave it out to use the browser's. */
  locale?: string;
  /** Translations of the built-in words. Any key left out falls back to the provider around this one, then English. */
  messages?: Partial<OzMessages>;
  /** Your router's navigate function, so Link uses client-side routing (React Aria RouterProvider). */
  navigate?: (path: string, routerOptions?: unknown) => void;
  /** Turns a router path into a real href, for routers with a base path. Needs navigate. */
  useHref?: (href: string) => string;
  children: ReactNode;
};

/**
 * OzProvider: wrap your app once. It sets the locale, supplies the components' built-in words in your language
 * and, optionally, connects Link to your router. It renders nothing itself. Without it, everything is English.
 * Set lang and dir on <html> yourself, on the server; OzProvider doesn't touch the document.
 *
 *   <OzProvider locale="fr-FR" messages={fr} navigate={router.push}><App /></OzProvider>
 */
export function OzProvider({ locale, messages, navigate, useHref, children }: OzProviderProps) {
  const parent = useContext(MessagesContext);
  const merged = useMemo(() => ({ ...parent, ...definedOnly(messages) }), [parent, messages]);
  let tree = <MessagesContext.Provider value={merged}>{children}</MessagesContext.Provider>;
  if (navigate) tree = <RouterProvider navigate={navigate} useHref={useHref}>{tree}</RouterProvider>;
  if (locale) tree = <I18nProvider locale={locale}>{tree}</I18nProvider>;
  return tree;
}

/** The built-in words in the current language, for your own components to match ours. English without a provider. */
export function useOzMessages(): OzMessages {
  return useContext(MessagesContext);
}

function definedOnly(messages: Partial<OzMessages> | undefined): Partial<OzMessages> {
  if (!messages) return {};
  return Object.fromEntries(Object.entries(messages).filter(([, v]) => v !== undefined && v !== '')) as Partial<OzMessages>;
}
