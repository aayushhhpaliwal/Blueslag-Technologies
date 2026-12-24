import { LegacyPage, legacyMetadata } from '@/lib/legacy-page';

export const dynamic = 'force-static';
export const metadata = legacyMetadata('home-classic');

export default function Page() {
  return <LegacyPage slug="home-classic" />;
}
