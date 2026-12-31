import type { Color } from '../types/color';

export function download(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const toJson = (colors: Color[]) => JSON.stringify(colors, null, 2);

export const toCsv = (colors: Color[]) =>
  'Hex,R,G,B\n' +
  colors.map(({ hex, r, g, b }) => `${hex},${r},${g},${b}`).join('\n');

export const downloadJson = (colors: Color[]) =>
  download('favorites.json', toJson(colors), 'application/json');

export const downloadCsv = (colors: Color[]) =>
  download('favorites.csv', toCsv(colors), 'text/csv;charset=utf-8');
