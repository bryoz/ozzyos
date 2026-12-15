/** One icon's drawing: its elements in drawing order, as generated from packages/css/icons. */
export type IconData = {
  readonly name: string;
  readonly elements: ReadonlyArray<readonly [tag: 'path' | 'circle' | 'line' | 'polyline' | 'rect' | 'ellipse', attrs: Readonly<Record<string, string>>]>;
};
