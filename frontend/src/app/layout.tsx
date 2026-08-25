import type { Metadata } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://plan-fit.ru';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Дизайн-планировщик интерьера онлайн — расстановка мебели по фото',
    template: '%s | Дизайн-планировщик интерьера',
  },
  description:
    'Загрузите фото комнаты и получите варианты дизайна интерьера с расстановкой мебели из реального каталога. Планировка комнаты и визуализация интерьера онлайн.',
  keywords: [
    'дизайн интерьера онлайн',
    'планировка комнаты',
    'расставить мебель онлайн',
    'визуализация интерьера',
    '3D планировка квартиры',
  ],
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: siteUrl,
    siteName: 'Дизайн-планировщик интерьера',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
