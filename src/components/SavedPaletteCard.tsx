import { useRef, useState } from 'react';
import { CopyPlus, Pencil, SquarePen, Trash2, Link2 } from 'lucide-react';
import type { Palette } from '../types/palette';
import { MAX_PALETTE_NAME } from '../lib/palette';

interface Props {
  palette: Palette;
  /** This palette is the one open in the editor right now. */
  isOpen: boolean;
  onOpen: () => void;
  onRename: (name: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onShare: () => void;
}

const iconButton =
  'grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink';

function RenameForm({
  initial,
  onFinish,
}: {
  initial: string;
  onFinish: (name: string | null) => void;
}) {
  const [draft, setDraft] = useState(initial);
  // Enter, Escape and clicking away can all happen; only the first counts.
  const finished = useRef(false);

  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    onFinish(save ? draft : null);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        finish(true);
      }}
    >
      <input
        autoFocus
        value={draft}
        maxLength={MAX_PALETTE_NAME}
        aria-label="New name"
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') finish(false);
        }}
        className="h-7 w-full rounded-lg border border-cur bg-bg px-2 font-display text-[17px] font-semibold tracking-tight outline-none"
      />
    </form>
  );
}

export function SavedPaletteCard({
  palette,
  isOpen,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
  onShare,
}: Props) {
  const [renaming, setRenaming] = useState(false);

  return (
    <li className="rounded-[18px] border border-line bg-surface p-2 pb-2.5">
      <div className="flex h-24 overflow-hidden rounded-xl">
        {palette.colors.map((c, i) => (
          <span
            key={`${c.hex}-${i}`}
            className="flex-1"
            style={{ background: c.hex }}
          />
        ))}
      </div>

      <div className="mx-2 mt-3 min-h-12">
        {renaming ? (
          <RenameForm
            initial={palette.name}
            onFinish={(name) => {
              setRenaming(false);
              if (name !== null) onRename(name);
            }}
          />
        ) : (
          <p className="truncate font-display text-[17px] font-semibold tracking-tight">
            {palette.name}
          </p>
        )}
        <p className="text-[12.5px] text-muted">
          <span>{palette.colors.length} colors</span>
          {isOpen && <span> · In editor</span>}
        </p>
      </div>

      <div className="mt-1 flex items-center gap-1 px-1">
        <button
          onClick={onOpen}
          aria-label={`Open ${palette.name} in editor`}
          className="mr-auto inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-soft"
        >
          <SquarePen size={16} /> Open
        </button>
        <button
          onClick={() => setRenaming(true)}
          aria-label={`Rename ${palette.name}`}
          title="Rename"
          className={iconButton}
        >
          <Pencil size={16} />
        </button>
        <button
          onClick={onDuplicate}
          aria-label={`Duplicate ${palette.name}`}
          title="Duplicate"
          className={iconButton}
        >
          <CopyPlus size={16} />
        </button>
        <button
          onClick={onShare}
          aria-label={`Copy link to ${palette.name}`}
          title="Copy link"
          className="iconButton"
        >
          <Link2 size={16} />
        </button>
        <button
          onClick={onDelete}
          aria-label={`Delete ${palette.name}`}
          title="Delete"
          className={iconButton}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}
