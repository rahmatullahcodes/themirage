import type { Metadata } from 'next';
import { listAllCreators } from '@/lib/contentStore';
import { buildPublicMetadata, DEFAULT_OG_IMAGE, NOINDEX_METADATA } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { handle: string };
}): Promise<Metadata> {
  let rawHandle = params?.handle || '';
  try {
    rawHandle = decodeURIComponent(rawHandle);
  } catch {}

  const creator = listAllCreators({ handle: rawHandle })[0];
  if (!creator) {
    return {
      title: 'Creator Not Found',
      ...NOINDEX_METADATA,
    };
  }

  const cleanBio = (creator.bio || '').trim();
  const description =
    cleanBio.length > 0
      ? `${cleanBio.slice(0, 145)}${cleanBio.length > 145 ? '...' : ''}`
      : `Subscribe to ${creator.name} (@${creator.handle}) on The Mirage World for exclusive photos, videos, pay-per-view content, and 1-on-1 chat.`;

  const imageUrl =
    creator.avatar && (creator.avatar.startsWith('http') || creator.avatar.startsWith('/'))
      ? creator.avatar
      : DEFAULT_OG_IMAGE;

  return buildPublicMetadata({
    title: `${creator.name} (@${creator.handle})`,
    description,
    path: `/creator/${encodeURIComponent(creator.handle)}`,
    imageUrl,
  });
}

export default function CreatorProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
