export type EditorShortcut = 'regenerate' | 'undo' | 'redo';

export interface KeyInfo {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  /** Focus is in a field where you type text (input, textarea, ...). */
  inTextField: boolean;
  /** Focus is on anything that already reacts to keys (button, link, field, ...). */
  onControl: boolean;
}

/**
 * Decides what a key press means in the palette editor, or null if nothing.
 * Space only works when no button or field has focus, because Space already
 * means "press" there. Undo and redo leave text fields alone so typing keeps
 * its own undo.
 */
export function getEditorShortcut(k: KeyInfo): EditorShortcut | null {
  const command = k.ctrlKey || k.metaKey;

  if (k.key === ' ' && !command && !k.shiftKey && !k.altKey && !k.onControl) {
    return 'regenerate';
  }

  if (command && !k.altKey && !k.inTextField) {
    const key = k.key.toLowerCase();
    if (key === 'z') return k.shiftKey ? 'redo' : 'undo';
    if (key === 'y' && !k.shiftKey) return 'redo';
  }

  return null;
}
