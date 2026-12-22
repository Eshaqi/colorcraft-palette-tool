import type { Color } from './color';

export interface Palette {
  id: string;
  name: string;
  colors: Color[];
  //**Milliseconds since 1970 (What Date.now() returns) */
  createdAt: number;
}
