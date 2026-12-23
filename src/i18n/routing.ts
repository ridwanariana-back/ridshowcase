import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en', 'id'],
  defaultLocale: 'en',
  // Jangan tebak bahasa dari browser pengunjung: kunjungan pertama selalu Inggris.
  // Pengunjung tetap bisa pindah ke Indonesia lewat tombol bahasa (prefix /id).
  localeDetection: false
});

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);