import { useIntl } from 'react-intl';

export type InputType = 'url' | 'text' | 'vcard' | 'wifi';

interface InputTypeSelectorProps {
  value: InputType;
  onChange: (type: InputType) => void;
}

const TABS: { id: InputType; labelId: string }[] = [
  { id: 'url', labelId: 'tools.qr.tab.url' },
  { id: 'text', labelId: 'tools.qr.tab.text' },
  { id: 'vcard', labelId: 'tools.qr.tab.vcard' },
  { id: 'wifi', labelId: 'tools.qr.tab.wifi' },
];

export function InputTypeSelector({ value, onChange }: InputTypeSelectorProps) {
  const intl = useIntl();
  return (
    <div role="tablist" className="flex border-2 border-border-dim overflow-hidden">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 px-3 py-2 font-display text-pixel-xs uppercase transition-colors duration-150 cursor-pointer ${
            value === tab.id
              ? 'bg-neon-green text-bg-void'
              : 'bg-bg-dark text-text-muted hover:text-text-primary hover:bg-bg-surface'
          }`}
        >
          {intl.formatMessage({ id: tab.labelId })}
        </button>
      ))}
    </div>
  );
}
