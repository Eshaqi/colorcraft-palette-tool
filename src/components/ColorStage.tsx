import type { Color } from '../types/color';
import { formatHsl, formatRgb, getContrast, makeShades } from '../lib/color';
import { getColorName } from '../lib/colorName';

interface Props {
  color: Color;
  onSelectShade: (c: Color) => void;
}

const pill =
  'inline-flex h-[34px] items-center rounded-full px-3.5 text-sm font-medium backdrop-blur-sm bg-[color-mix(in_srgb,var(--cur-ink)_16%,transparent)]';

export function ColorStage({ color, onSelectShade }: Props) {
  const contrast = getContrast(color);
  const colorName = getColorName(color);
  const { colors, baseIndex } = makeShades(color);

  return (
    <div className="stage-bg flex min-h-80 flex-col justify-between rounded-3xl bg-cur p-5 text-cur-ink md:min-h-125 md:rounded-[28px] md:p-7">
      <div className="flex items-start justify-between gap-3">
        <span
          className={pill}
          title={colorName.exact ? 'CSS color name' : 'Closest CSS color name'}
        >
          {colorName.name}
        </span>
        <span className={pill}>
          {contrast.bestRatio.toFixed(1)}:1 with {contrast.best} text
        </span>
      </div>

      <div>
        <p
          aria-label={`Current color ${color.hex.toUpperCase()}`}
          className="font-display text-[clamp(3.25rem,7.2vw,7.25rem)] font-bold leading-[.95] tracking-[-0.04em]"
        >
          {color.hex.toUpperCase()}
        </p>
        <p className="mt-2.5 text-base opacity-90 md:text-[19px]">
          {formatRgb(color)} <span className="opacity-60">|</span>{' '}
          {formatHsl(color)}
        </p>

        <div
          role="group"
          aria-label="Lighter and darker shades"
          className="mt-6 flex h-11 overflow-hidden rounded-xl ring-1 ring-white/35"
        >
          {colors.map((shade, i) => {
            const isBase = i === baseIndex;
            return (
              <button
                key={shade.hex + i}
                onClick={() => onSelectShade(shade)}
                aria-label={`Use shade ${shade.hex.toUpperCase()}`}
                aria-current={isBase}
                title={shade.hex.toUpperCase()}
                style={{ background: shade.hex, color: getContrast(shade).ink }}
                className="relative flex-1 transition-[flex-grow] duration-150 hover:flex-[1.4] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
              >
                {isBase && (
                  <span className="absolute bottom-2 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-current" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
