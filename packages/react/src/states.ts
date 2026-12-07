/**
 * UI element states, shared by every OzzyOS component.
 *
 * Four types (see Storybook › Foundations › UI element states):
 * - Control state: what the element can do. One at a time; the most restrictive wins.
 * - Value state: the result of validation. Input elements only. One at a time; the most severe wins.
 * - Visual state (regular, hovered, pressed): set by the component from pointer input, never by the app.
 * - Additional states (focused, selected, required): combine with the others.
 *
 * The same words are used everywhere; only the casing changes:
 * prop `controlState="readOnly"` → `data-control-state="read-only"` → token `field.surface.read-only`
 * → Figma property `Control state = Read only`.
 *
 * Hidden is a control state too, but a hidden element isn't rendered, so it has no prop.
 */
export type ControlState = 'enabled' | 'disabled' | 'readOnly' | 'displayOnly';

/** Warning comes in a later release. */
export type ValueState = 'neutral' | 'error' | 'success' | 'information';

/** `readOnly` → `read-only`, for data attributes and token names. */
export const kebab = (state: string) => state.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
