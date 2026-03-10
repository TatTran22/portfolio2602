import { useIntl } from 'react-intl';

export type ECLevel = 'L' | 'M' | 'Q' | 'H';

export type QrOptions = {
  fgColor: string;
  bgColor: string;
  size: number;
  ecLevel: ECLevel;
};

interface QrOptionsPanelProps {
  value: QrOptions;
  onChange: (value: QrOptions) => void;
}

const EC_LEVELS: ECLevel[] = ['L', 'M', 'Q', 'H'];
const SIZES = [128, 256, 384, 512, 640, 768, 896, 1024];

export function QrOptionsPanel({ value, onChange }: QrOptionsPanelProps) {
  const intl = useIntl();

  const labelClass = 'font-display text-pixel-xs text-text-muted uppercase';
  const inputClass =
    'bg-bg-dark border-2 border-border-dim focus:border-neon-green outline-none px-3 py-2 font-body text-vt-base text-text-primary w-full transition-colors duration-150';

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-pixel-sm neon-text-green uppercase">
        {intl.formatMessage({ id: 'tools.qr.options.title' })}
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {/* Foreground color */}
        <div className="flex flex-col gap-1">
          <label className={labelClass}>
            {intl.formatMessage({ id: 'tools.qr.options.fgColor' })}
          </label>
          <div className="flex items-center gap-2 border-2 border-border-dim bg-bg-dark px-2 py-1">
            <input
              type="color"
              value={value.fgColor}
              onChange={(e) => onChange({ ...value, fgColor: e.target.value })}
              className="w-8 h-8 cursor-pointer bg-transparent border-none"
            />
            <span className="font-body text-vt-base text-text-muted">{value.fgColor}</span>
          </div>
        </div>

        {/* Background color */}
        <div className="flex flex-col gap-1">
          <label className={labelClass}>
            {intl.formatMessage({ id: 'tools.qr.options.bgColor' })}
          </label>
          <div className="flex items-center gap-2 border-2 border-border-dim bg-bg-dark px-2 py-1">
            <input
              type="color"
              value={value.bgColor}
              onChange={(e) => onChange({ ...value, bgColor: e.target.value })}
              className="w-8 h-8 cursor-pointer bg-transparent border-none"
            />
            <span className="font-body text-vt-base text-text-muted">{value.bgColor}</span>
          </div>
        </div>
      </div>

      {/* Size */}
      <div className="flex flex-col gap-1">
        <label className={labelClass}>
          {intl.formatMessage({ id: 'tools.qr.options.size' })}: {value.size}px
        </label>
        <input
          type="range"
          min={0}
          max={SIZES.length - 1}
          step={1}
          value={SIZES.indexOf(value.size)}
          onChange={(e) => onChange({ ...value, size: SIZES[Number(e.target.value)] })}
          className="accent-neon-green w-full"
        />
        <div className="flex justify-between font-body text-vt-xs text-text-dim">
          <span>128px</span>
          <span>1024px</span>
        </div>
      </div>

      {/* EC Level */}
      <div className="flex flex-col gap-1">
        <label className={labelClass}>
          {intl.formatMessage({ id: 'tools.qr.options.ecLevel' })}
        </label>
        <select
          value={value.ecLevel}
          onChange={(e) => onChange({ ...value, ecLevel: e.target.value as ECLevel })}
          className={inputClass}
        >
          {EC_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl} — {intl.formatMessage({ id: `tools.qr.options.ecLevel.${lvl}` })}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
