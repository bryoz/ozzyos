---
"@ozzyos/react": minor
---

Add `OzProvider`: wrap your app once to set the `locale` (passed to React Aria), translate the components' built-in words with `messages`, and optionally connect `Link` to your router with `navigate` and `useHref`. Without it everything stays English. Component props such as `closeLabel` still win.

The built-in words (`optional`, `close`, `cancel`, `errorSummaryTitle`, `opensInNewTab`, `on`, `off`) now live in one list. "(optional)" can be translated for the first time. The English list ships as `@ozzyos/react/messages/en.json`; `builtInWords` says where each appears and `useOzMessages()` gives your own components the same words.
