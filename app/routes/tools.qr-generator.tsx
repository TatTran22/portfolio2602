import type { Route } from './+types/tools.qr-generator';
import { QrGeneratorPage } from '~/components/tools/qr-generator/QrGeneratorPage';

export function meta({ matches }: Route.MetaArgs) {
  const localeMatch = matches.find(
    (m) => m?.data && typeof m.data === 'object' && 'locale' in m.data,
  );
  const locale =
    localeMatch?.data &&
    typeof localeMatch.data === 'object' &&
    'locale' in localeMatch.data
      ? (localeMatch.data as { locale: 'en' | 'vi' }).locale
      : 'en';

  return locale === 'vi'
    ? [
        { title: 'Tạo Mã QR | Tat Tran' },
        { name: 'description', content: 'Tạo mã QR cho URL, văn bản, danh bạ & WiFi — miễn phí, hoàn toàn trên trình duyệt.' },
      ]
    : [
        { title: 'QR Code Generator | Tat Tran' },
        { name: 'description', content: 'Generate QR codes for URLs, text, contacts & WiFi — free, entirely in your browser.' },
      ];
}

export default function QrGeneratorRoute() {
  return <QrGeneratorPage />;
}
