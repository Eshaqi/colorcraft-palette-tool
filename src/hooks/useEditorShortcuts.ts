import { useEffect } from 'react';
import { getEditorShortcut, type EditorShortcut } from '../lib/shortcuts';

const TEXT_FIELD = 'input, textarea, select, [contenteditable]';
const CONTROL = `${TEXT_FIELD}, button, a, summary, [role="button"]`;

/** Listens for editor shortcuts while the component that calls it is on screen. */
export function useEditorShortcuts(
  actions: Record<EditorShortcut, () => void>
) {
  const { regenerate, undo, redo } = actions;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return; // holding Space should not spin the palette

      const target = event.target instanceof Element ? event.target : null;
      const shortcut = getEditorShortcut({
        key: event.key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        inTextField: target?.closest(TEXT_FIELD) != null,
        onControl: target?.closest(CONTROL) != null,
      });
      if (!shortcut) return;

      event.preventDefault(); // stops Space from scrolling the page
      ({ regenerate, undo, redo })[shortcut]();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [regenerate, undo, redo]);
}
