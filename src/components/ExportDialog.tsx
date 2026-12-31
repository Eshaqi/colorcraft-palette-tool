import { useEffect, useRef, useState } from 'react';
import { Copy, Download, X } from 'lucide-react';
import {
  EXPORT_FORMATS,
  VALUE_FORMATS,
  exportFilename,
  generateCode,
  slugify,
  tokenName,
  tokensFor,
  type ExportFormat,
  type ExportSource,
  type ValueFormat,
} from '../lib/codeExport';
import { download } from '../lib/export';
import { useClipboard } from '../hooks/useClipboard';
import { useToast } from '../hooks/useToast';

interface Props {
  /** What to export. null means the dialog is closes */
  source: ExportSource | null;
  onClose: () => void;
}

/** A model window built on the browser's own <dialog> element. */
export function ExportDialog({ source, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Open and close the real dialog to match `source`. showModal() gives us
  // Escape to close, a focus trap, and focus returning to the button that
  // opened it, with no extra code.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (source && !dialog.open) dialog.showModal();
    if (!source && dialog.open) dialog.close();
  }, [source]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="export-title"
      onClose={onClose}
      // A click on the dark area around the window lands on the dialog itself.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-[min(42rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
    >
      {source && <ExportPanel source={source} onClose={onClose} />}
    </dialog>
  );
}

function hintFor(format: ExportFormat, example: string): string {
  switch (format) {
    case 'css':
      return `Paste it into any stylesheet, then use var(--${example}).`;
    case 'tailwind':
      return `Paste it into your main CSS file, below the line @import "tailwindcss". Then use classes like bg-${example} or text-${example}.`;
    case 'scss':
      return `Use the variables in your Sass files, like $${example}.`;
    case 'json':
      return 'Follows the Design Tokens format (version 2025.10), which design and build tools can read.';
  }
}

const field =
  'h-10 rounded-xl border border-line bg-bg px-3 outline-none focus:border-cur';

function ExportPanel({
  source,
  onClose,
}: {
  source: ExportSource;
  onClose: () => void;
}) {
  const toast = useToast();
  const { copy } = useClipboard();
  const [format, setFormat] = useState<ExportFormat>('css');
  const [valueFormat, setValueFormat] = useState<ValueFormat>('hex');
  const [name, setName] = useState(source.defaultName);

  const group = slugify(name, 'color');
  const tokens = tokensFor(group, source.colors, {
    indexed: source.kind !== 'color',
  });
  const code = generateCode(tokens, format, valueFormat);
  const info = EXPORT_FORMATS.find((f) => f.id === format) ?? EXPORT_FORMATS[0];
  const filename = exportFilename(group, format);

  const handleCopy = async () => {
    const ok = await copy('export-code', code);
    toast(
      ok ? 'Code copied' : "Couldn't copy the code",
      ok ? 'success' : 'error'
    );
  };

  const handleDownload = () => {
    download(filename, code, info.mime);
    toast(`Downloaded ${filename}`, 'success');
  };

  return (
    <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
      <div className="flex items-start justify-between gap-4 border-b border-line p-5">
        <div className="min-w-0">
          <h2
            id="export-title"
            className="font-display text-xl font-semibold tracking-tight"
          >
            Export code
          </h2>
          <p className="truncate text-sm text-muted">{source.title}</p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className="grid size-9 flex-none place-items-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto overscroll-contain p-5">
        <div
          role="group"
          aria-label="Code format"
          className="flex flex-wrap gap-2"
        >
          {EXPORT_FORMATS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFormat(f.id)}
              aria-pressed={f.id === format}
              className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${
                f.id === format
                  ? 'bg-ink text-bg'
                  : 'bg-soft text-muted hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          <label className="flex min-w-40 flex-1 flex-col gap-1.5 text-sm font-medium">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              className={field}
            />
          </label>
          {format !== 'json' && (
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Color values
              <select
                value={valueFormat}
                onChange={(e) => setValueFormat(e.target.value as ValueFormat)}
                className={field}
              >
                {VALUE_FORMATS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <pre
          tabIndex={0}
          aria-label="Code preview"
          className="max-h-72 overflow-auto rounded-xl bg-soft p-4 text-[13px] leading-relaxed outline-none focus-visible:outline-2 focus-visible:outline-cur"
        >
          <code>{code}</code>
        </pre>

        <p className="text-sm text-muted">
          {hintFor(format, tokenName(tokens[0]))}
        </p>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line p-4">
        <button
          onClick={handleDownload}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 font-medium transition-colors hover:bg-soft"
        >
          <Download size={18} /> Download
        </button>
        <button
          onClick={handleCopy}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-cur px-4 font-medium text-cur-ink transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cur"
        >
          <Copy size={18} /> Copy code
        </button>
      </div>
    </div>
  );
}
