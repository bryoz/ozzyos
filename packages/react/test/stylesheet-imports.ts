// Type-checked, never run. Apps import the stylesheets for their side effects; TypeScript 6 and
// later reject a side-effect import it can't resolve to type declarations. This keeps every
// stylesheet entry point of @ozzyos/css and @ozzyos/tokens typed (see each package's types/).
import '@ozzyos/css';
import '@ozzyos/css/layout.css';
import '@ozzyos/tokens/css';
import '@ozzyos/tokens/css/themes/ozzy-light.css';
