import { useIntl } from 'react-intl';

interface UrlFormProps {
  value: string;
  onChange: (value: string) => void;
}

export function UrlForm({ value, onChange }: UrlFormProps) {
  const intl = useIntl();
  return (
    <div className="flex flex-col gap-2">
      <label className="font-display text-pixel-xs text-text-muted uppercase">
        {intl.formatMessage({ id: 'tools.qr.field.url' })}
      </label>
      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={intl.formatMessage({ id: 'tools.qr.field.url.placeholder' })}
        className="bg-bg-dark border-2 border-border-dim focus:border-neon-green outline-none px-3 py-2 font-body text-vt-base text-text-primary w-full transition-colors duration-150"
      />
    </div>
  );
}
