import { describe, expect, it } from 'vitest';
import { getEditorShortcut, type KeyInfo } from './shortcuts';

const key = (overrides: Partial<KeyInfo>): KeyInfo => ({
  key: '',
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  inTextField: false,
  onControl: false,
  ...overrides,
});

describe('getEditorShortcut', () => {
  it('Space regenerates when nothing has focus', () => {
    expect(getEditorShortcut(key({ key: ' ' }))).toBe('regenerate');
  });

  it('Space is left alone on buttons, links and fields', () => {
    expect(getEditorShortcut(key({ key: ' ', onControl: true }))).toBeNull();
    expect(
      getEditorShortcut(key({ key: ' ', onControl: true, inTextField: true }))
    ).toBeNull();
  });

  it('Space with a modifier does nothing', () => {
    expect(getEditorShortcut(key({ key: ' ', ctrlKey: true }))).toBeNull();
    expect(getEditorShortcut(key({ key: ' ', shiftKey: true }))).toBeNull();
  });

  it('Ctrl or Cmd + Z undoes, with Shift redoes', () => {
    expect(getEditorShortcut(key({ key: 'z', ctrlKey: true }))).toBe('undo');
    expect(getEditorShortcut(key({ key: 'z', metaKey: true }))).toBe('undo');
    expect(
      getEditorShortcut(key({ key: 'Z', ctrlKey: true, shiftKey: true }))
    ).toBe('redo');
  });

  it('Ctrl + Y redoes', () => {
    expect(getEditorShortcut(key({ key: 'y', ctrlKey: true }))).toBe('redo');
  });

  it('leaves undo and redo alone while typing in a text field', () => {
    expect(
      getEditorShortcut(key({ key: 'z', ctrlKey: true, inTextField: true }))
    ).toBeNull();
  });

  it('ignores other keys', () => {
    expect(getEditorShortcut(key({ key: 'a' }))).toBeNull();
    expect(getEditorShortcut(key({ key: 'z' }))).toBeNull();
  });
});
