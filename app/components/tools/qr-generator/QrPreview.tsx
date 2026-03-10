import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { useIntl } from 'react-intl';
import { PixelButton } from '~/components/ui/PixelButton';
import type { QrOptions } from './QrOptionsPanel';

interface QrPreviewProps {
  data: string;
  options: QrOptions;
}

export function QrPreview({ data, options }: QrPreviewProps) {
  const intl = useIntl();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!data.trim()) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setRenderError(null);
      return;
    }

    QRCode.toCanvas(canvas, data, {
      width: options.size,
      margin: 2,
      color: {
        dark: options.fgColor,
        light: options.bgColor,
      },
      errorCorrectionLevel: options.ecLevel,
    })
      .then(() => setRenderError(null))
      .catch(() => {
        setRenderError(intl.formatMessage({ id: 'tools.qr.preview.error' }));
      });
  }, [data, options, intl]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas || !data.trim() || renderError) return;
    const link = document.createElement('a');
    link.download = 'qr-code.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const isEmpty = !data.trim();
  const canDownload = !isEmpty && !renderError;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="border-2 border-border-dim bg-bg-dark p-2 flex items-center justify-center min-h-[200px] min-w-[200px]">
        {isEmpty ? (
          <p className="font-body text-vt-base text-text-dim text-center px-4">
            {intl.formatMessage({ id: 'tools.qr.preview.empty' })}
          </p>
        ) : null}
        <canvas
          ref={canvasRef}
          className={isEmpty || renderError ? 'hidden' : 'block'}
          style={{ imageRendering: 'pixelated' }}
        />
        {renderError ? (
          <p className="font-body text-vt-base text-error-red text-center px-4">
            {renderError}
          </p>
        ) : null}
      </div>

      <PixelButton
        onClick={handleDownload}
        disabled={!canDownload}
        variant="primary"
        size="md"
        className={!canDownload ? 'opacity-40 cursor-not-allowed' : ''}
      >
        {intl.formatMessage({ id: 'tools.qr.download' })}
      </PixelButton>
    </div>
  );
}
