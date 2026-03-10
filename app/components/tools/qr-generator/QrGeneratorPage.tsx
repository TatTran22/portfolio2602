import { useState } from 'react';
import { useIntl } from 'react-intl';
import { TerminalWindow } from '~/components/layout/TerminalWindow';
import { NeonCard } from '~/components/ui/NeonCard';
import { InputTypeSelector, type InputType } from './InputTypeSelector';
import { UrlForm } from './forms/UrlForm';
import { TextForm } from './forms/TextForm';
import { VCardForm, buildVCardString, type VCardData } from './forms/VCardForm';
import { WiFiForm, buildWifiString, type WiFiData } from './forms/WiFiForm';
import { QrOptionsPanel, type QrOptions } from './QrOptionsPanel';
import { QrPreview } from './QrPreview';

const DEFAULT_OPTIONS: QrOptions = {
  fgColor: '#00E699',
  bgColor: '#0a0a0f',
  size: 256,
  ecLevel: 'M',
};

const DEFAULT_VCARD: VCardData = { name: '', phone: '', email: '', org: '', url: '' };
const DEFAULT_WIFI: WiFiData = { ssid: '', password: '', security: 'WPA', hidden: false };

export function QrGeneratorPage() {
  const intl = useIntl();

  const [inputType, setInputType] = useState<InputType>('url');
  const [urlValue, setUrlValue] = useState('');
  const [textValue, setTextValue] = useState('');
  const [vcardValue, setVcardValue] = useState<VCardData>(DEFAULT_VCARD);
  const [wifiValue, setWifiValue] = useState<WiFiData>(DEFAULT_WIFI);
  const [options, setOptions] = useState<QrOptions>(DEFAULT_OPTIONS);

  const qrData = (() => {
    switch (inputType) {
      case 'url':
        return urlValue;
      case 'text':
        return textValue;
      case 'vcard':
        return buildVCardString(vcardValue);
      case 'wifi':
        return buildWifiString(wifiValue);
    }
  })();

  // For vcard/wifi, only render QR if there's meaningful content
  const effectiveData = (() => {
    if (inputType === 'vcard') {
      const hasData = Object.values(vcardValue).some((v) => v.trim() !== '');
      return hasData ? qrData : '';
    }
    if (inputType === 'wifi') {
      return wifiValue.ssid.trim() ? qrData : '';
    }
    return qrData;
  })();

  return (
    <div className="min-h-screen bg-bg-void pt-20 pb-16">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="font-display text-pixel-lg neon-text-green uppercase mb-2">
            {intl.formatMessage({ id: 'tools.qr.title' })}
          </h1>
          <p className="font-body text-vt-base text-text-muted">
            {intl.formatMessage({ id: 'tools.qr.subtitle' })}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left panel: inputs + options */}
          <div className="flex flex-col gap-4">
            <TerminalWindow title="qr-generator.exe">
              <div className="flex flex-col gap-4">
                <InputTypeSelector value={inputType} onChange={setInputType} />

                <div>
                  {inputType === 'url' && (
                    <UrlForm value={urlValue} onChange={setUrlValue} />
                  )}
                  {inputType === 'text' && (
                    <TextForm value={textValue} onChange={setTextValue} />
                  )}
                  {inputType === 'vcard' && (
                    <VCardForm value={vcardValue} onChange={setVcardValue} />
                  )}
                  {inputType === 'wifi' && (
                    <WiFiForm value={wifiValue} onChange={setWifiValue} />
                  )}
                </div>
              </div>
            </TerminalWindow>

            <NeonCard variant="cyan" className="p-4">
              <QrOptionsPanel value={options} onChange={setOptions} />
            </NeonCard>
          </div>

          {/* Right panel: preview */}
          <NeonCard variant="green" className="flex flex-col items-center justify-center p-6">
            <QrPreview data={effectiveData} options={options} />
          </NeonCard>
        </div>
      </div>
    </div>
  );
}
