export interface Color {
  /** Lowercase, 6-digit, with leading "#", e.g. "#5b3df5" */
  hex: string;
  r: number;
  g: number;
  b: number;
}
export type Theme = 'light' | 'dark';

export type WcagLevel = 'AAA' | 'AA' | 'AA large' | 'Fail';
