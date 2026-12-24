import { LegacyPage, legacyMetadata } from '@/lib/legacy-page';

export const dynamic = 'force-static';
export const metadata = legacyMetadata('development');

export default function Page() {
  return <LegacyPage slug="development" />;
}
