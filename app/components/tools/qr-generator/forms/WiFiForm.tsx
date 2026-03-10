import { useIntl } from 'react-intl';

export type WiFiData = {
  ssid: string;
  password: string;
  security: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
};

interface WiFiFormProps {
  value: WiFiData;
  onChange: (value: WiFiData) => void;
}

function escapeWifi(str: string): string {
  // Escape special chars: \ " ; , : for WiFi QR strings
  return str.replace(/([\\";,:])/g, '\\$1');
}

export function buildWifiString(data: WiFiData): string {
  const ssid = escapeWifi(data.ssid);
  const password = data.security === 'nopass' ? '' : escapeWifi(data.password);
  const hidden = data.hidden ? 'true' : 'false';
  return `WIFI:T:${data.security};S:${ssid};P:${password};H:${hidden};;`;
}

export function WiFiForm({ value, onChange }: WiFiFormProps) {
  const intl = useIntl();

  const inputClass =
    'bg-bg-dark border-2 border-border-dim focus:border-neon-green outline-none px-3 py-2 font-body text-vt-base text-text-primary w-full transition-colors duration-150';
  const labelClass = 'font-display text-pixel-xs text-text-muted uppercase';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <label className={labelClass}>{intl.formatMessage({ id: 'tools.qr.field.ssid' })}</label>
        <input
          type="text"
          value={value.ssid}
          onChange={(e) => onChange({ ...value, ssid: e.target.value })}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className={labelClass}>
          {intl.formatMessage({ id: 'tools.qr.field.security' })}
        </label>
        <select
          value={value.security}
          onChange={(e) =>
            onChange({ ...value, security: e.target.value as WiFiData['security'] })
          }
          className={inputClass}
        >
          <option value="WPA">WPA/WPA2</option>
          <option value="WEP">WEP</option>
          <option value="nopass">{intl.formatMessage({ id: 'tools.qr.field.security.none' })}</option>
        </select>
      </div>

      {value.security !== 'nopass' && (
        <div className="flex flex-col gap-1">
          <label className={labelClass}>
            {intl.formatMessage({ id: 'tools.qr.field.password' })}
          </label>
          <input
            type="password"
            value={value.password}
            onChange={(e) => onChange({ ...value, password: e.target.value })}
            className={inputClass}
          />
        </div>
      )}

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={value.hidden}
          onChange={(e) => onChange({ ...value, hidden: e.target.checked })}
          className="accent-neon-green w-4 h-4"
        />
        <span className={labelClass}>{intl.formatMessage({ id: 'tools.qr.field.hidden' })}</span>
      </label>
    </div>
  );
}
