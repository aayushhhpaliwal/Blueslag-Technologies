import { LegacyPage, legacyMetadata } from '@/lib/legacy-page';

export const dynamic = 'force-static';
export const metadata = legacyMetadata('creative');

export default function Page() {
  return <LegacyPage slug="creative" />;
}
