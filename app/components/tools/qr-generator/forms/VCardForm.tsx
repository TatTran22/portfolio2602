import { useIntl } from 'react-intl';

export type VCardData = {
  name: string;
  phone: string;
  email: string;
  org: string;
  url: string;
};

interface VCardFormProps {
  value: VCardData;
  onChange: (value: VCardData) => void;
}

function escapeVCard(str: string): string {
  return str.replace(/[\\,;]/g, (c) => `\\${c}`);
}

export function buildVCardString(data: VCardData): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
  if (data.name) lines.push(`FN:${escapeVCard(data.name)}`);
  if (data.phone) lines.push(`TEL:${data.phone}`);
  if (data.email) lines.push(`EMAIL:${data.email}`);
  if (data.org) lines.push(`ORG:${escapeVCard(data.org)}`);
  if (data.url) lines.push(`URL:${data.url}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

export function VCardForm({ value, onChange }: VCardFormProps) {
  const intl = useIntl();

  const set = (key: keyof VCardData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, [key]: e.target.value });
  };

  const inputClass =
    'bg-bg-dark border-2 border-border-dim focus:border-neon-green outline-none px-3 py-2 font-body text-vt-base text-text-primary w-full transition-colors duration-150';
  const labelClass = 'font-display text-pixel-xs text-text-muted uppercase';

  return (
    <div className="flex flex-col gap-3">
      {(
        [
          ['name', 'tools.qr.field.name', 'text'],
          ['phone', 'tools.qr.field.phone', 'tel'],
          ['email', 'tools.qr.field.email', 'email'],
          ['org', 'tools.qr.field.org', 'text'],
          ['url', 'tools.qr.field.url', 'url'],
        ] as const
      ).map(([key, labelId, type]) => (
        <div key={key} className="flex flex-col gap-1">
          <label className={labelClass}>{intl.formatMessage({ id: labelId })}</label>
          <input
            type={type}
            value={value[key]}
            onChange={set(key)}
            className={inputClass}
          />
        </div>
      ))}
    </div>
  );
}
