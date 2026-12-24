import { LegacyPage, legacyMetadata } from '@/lib/legacy-page';

export const dynamic = 'force-static';
export const metadata = legacyMetadata('go-with-flow');

export default function Page() {
  return <LegacyPage slug="go-with-flow" />;
}
