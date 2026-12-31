import type { Color } from '../types/color';
import { useToast } from '../hooks/useToast';
import {
  formatHex,
  formatHsl,
  formatRgb,
  getContrast,
  parseColor,
} from '../lib/color';
import { useEffect, useRef, useState } from 'react';
import { useClipboard } from '../hooks/useClipboard';
import { useDebounce } from '../hooks/useDebounce';
import {
  Check,
  ChevronDown,
  Copy,
  Heart,
  Pipette,
  Search,
  Code,
} from 'lucide-react';
import { formatCmyk, formatHsb, formatOklch } from '../lib/colorFormats';
import { cssColorName } from '../lib/cssColors';

interface ValueRowProps {
  label: string;
  value: string;
  copied: boolean;
  bordered: boolean;
  onCopy: () => void;
}

function ValueRow({ label, value, copied, bordered, onCopy }: ValueRowProps) {
  return (
    <div
      className={`flex min-h-13 items-center py-1 pl-4 pr-1.5 ${bordered ? 'border-t border-line' : ''}`}
    >
      <b className="w-16 flex-none text-sm font-medium text-muted">{label}</b>
      <span className="min-w-0 break-words tabular-nums text-[15.5px] font-medium">
        {value}
      </span>
      <button
        onClick={onCopy}
        aria-label={`Copy ${label}`}
        className={`ml-auto grid size-10 flex-none place-items-center rounded-[10px] transition-colors ${
          copied
            ? 'bg-(--ok-bg) text-(--ok-ink)'
            : 'text-muted hover:bg-soft hover:text-ink'
        }`}
      >
        {copied ? <Check size={18} /> : <Copy size={18} />}
      </button>
    </div>
  );
}

interface Props {
  color: Color;
  isFavorite: boolean;
  onChange: (c: Color) => void;
  /** Called on Enter: add the current color to Recent right away. */
  onCommit: () => void;
  onSave: () => void;
  onExport: () => void;
}

export function FinderPanel({
  color,
  isFavorite,
  onChange,
  onCommit,
  onSave,
  onExport,
}: Props) {
  const toast = useToast();
  const { copy, copiedId } = useClipboard();
  const [text, setText] = useState(formatHex(color));
  const debouncedText = useDebounce(text, 400);

  // When the color changes because of something the user typed, don't
  // rewrite their text (typing "fff" must not jump to "#FFFFFF" mid-edit).
  const typedHex = useRef<string | null>(null);
  useEffect(() => {
    if (typedHex.current === color.hex) {
      typedHex.current = null;
      return;
    }
    setText(formatHex(color));
  }, [color]);

  const handleText = (value: string) => {
    setText(value);
    const parsed = parseColor(value);
    if (parsed) {
      typedHex.current = parsed.hex;
      onChange(parsed);
    }
  };

  const showError =
    debouncedText.trim() !== '' &&
    parseColor(debouncedText) === null &&
    parseColor(text) === null;

  const values = [
    { id: 'hex', label: 'HEX', value: formatHex(color) },
    { id: 'rgb', label: 'RGB', value: formatRgb(color) },
    { id: 'hsl', label: 'HSL', value: formatHsl(color) },
  ];

  const cssName = cssColorName(color);
  const moreValues = [
    { id: 'oklch', label: 'OKLCH', value: formatOklch(color) },
    { id: 'hsb', label: 'HSB', value: formatHsb(color) },
    { id: 'cmyk', label: 'CMYK', value: formatCmyk(color) },
    // Only shown when the color has exactly this CSS name.
    ...(cssName ? [{ id: 'name', label: 'Name', value: cssName }] : []),
  ];

  const handleCopy = async (id: string, label: string, value: string) => {
    const ok = await copy(id, value);
    toast(
      ok
        ? `${label} copied`
        : "Couldn't copy. Select the text and copy it manually.",
      ok ? 'success' : 'error'
    );
  };

  const contrast = getContrast(color);

  return (
    <div className="flex flex-col gap-5 rounded-[20px] border border-line bg-surface p-4.5 md:p-6">
      <h2 className="text-lg font-semibold tracking-tight">Find a color</h2>

      <div className="flex gap-2.5">
        <label
          className="group relative size-12 flex-none cursor-pointer rounded-xl border border-black/10 bg-cur focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cur"
          title="Pick a color"
        >
          <input
            type="color"
            value={color.hex}
            onChange={(e) => {
              const c = parseColor(e.target.value);
              if (c) onChange(c);
            }}
            aria-label="Pick a color visually"
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span className="absolute -bottom-1.5 -right-1.5 grid size-5.5 place-items-center rounded-full border border-line bg-surface text-ink">
            <Pipette size={12} strokeWidth={2.2} />
          </span>
        </label>

        <div
          className={`flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border bg-bg px-3.5 transition-shadow ${
            showError
              ? 'border-red-500 focus-within:shadow-[0_0_0_3px_rgb(239_68_68/.2)]'
              : 'border-line focus-within:border-cur focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--cur)_22%,transparent)]'
          }`}
        >
          <Search size={18} className="flex-none text-muted" />
          <input
            id="color-input"
            value={text}
            onChange={(e) => handleText(e.target.value)}
            onKeyDown={(e) =>
              e.key === 'Enter' && parseColor(text) && onCommit()
            }
            spellCheck={false}
            autoComplete="off"
            aria-label="Search by color code or name"
            aria-invalid={showError}
            aria-describedby="color-hint"
            placeholder="#5B3DF5"
            className="min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-muted"
          />
          <small className="hidden flex-none text-[13px] text-muted sm:inline">
            HEX, RGB, HSL or name
          </small>
        </div>
      </div>

      <p
        id="color-hint"
        className={`-mt-2 text-[13.5px] ${showError ? 'text-red-600 dark:text-red-400' : 'text-muted'}`}
      >
        {showError
          ? "That isn't a valid color. Try #5B3DF5, rgb(91, 61, 245) or hsl(250, 90%, 60%) or name like tomato."
          : 'Type a code or a name like "tomato", or tap the swatch to pick visually. Results update as you type.'}
      </p>

      <div className="overflow-hidden rounded-[14px] border border-line">
        {values.map((v, i) => (
          <ValueRow
            key={v.id}
            label={v.label}
            value={v.value}
            copied={copiedId === v.id}
            bordered={i > 0}
            onCopy={() => handleCopy(v.id, v.label, v.value)}
          />
        ))}

        <details className="group border-t border-line">
          <summary className="flex h-13 cursor-pointer list-none items-center justify-between pl-4 pr-3.5 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cur [&::-webkit-details-marker]:hidden">
            More formats
            <ChevronDown
              size={18}
              className="transition-transform group-open:rotate-180"
            />
          </summary>
          {moreValues.map((v) => (
            <ValueRow
              key={v.id}
              label={v.label}
              value={v.value}
              copied={copiedId === v.id}
              bordered
              onCopy={() => handleCopy(v.id, v.label, v.value)}
            />
          ))}
        </details>
      </div>

      <div
        className="grid grid-cols-2 gap-2.5"
        aria-label="Text contrast on this color"
      >
        {(['white', 'black'] as const).map((who) => {
          const info = contrast[who];
          const fail = info.level === 'Fail';
          return (
            <div
              key={who}
              className="flex flex-col gap-2.5 rounded-[14px] border border-line bg-cur p-3.5"
              style={{ color: who === 'white' ? '#fff' : '#000' }}
            >
              <span className="font-display text-3xl font-bold leading-none">
                Aa
              </span>
              <div className="flex flex-col items-start gap-1.5 text-[13px] lg:flex-row lg:items-center lg:justify-between">
                <span>
                  {who === 'white' ? 'White' : 'Black'} text{' '}
                  {info.ratio.toFixed(1)}:1
                </span>
                <span
                  className="inline-flex h-5.5 items-center whitespace-nowrap rounded-full bg-white/90 px-2 text-xs font-semibold"
                  style={{ color: fail ? '#9B2323' : '#17663A' }}
                >
                  {info.level}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2.5">
        <button
          onClick={onSave}
          className="flex h-13 flex-1 items-center justify-center gap-2.5 rounded-[14px] bg-cur text-base font-semibold text-cur-ink transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cur"
        >
          <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
          {isFavorite ? 'Saved in favorites' : 'Save to favorites'}
        </button>
        <button
          onClick={onExport}
          aria-label="Export color as code"
          title="Export as code"
          className="grid h-13 w-13 flex-none place-items-center rounded-[14px] border border-line bg-surface text-ink transition-colors hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cur"
        >
          <Code size={20} />
        </button>
      </div>
    </div>
  );
}
