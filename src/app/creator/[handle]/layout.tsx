import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { listAllCreators } from '@/lib/contentStore';
import {
  buildBreadcrumbJsonLd,
  buildPublicMetadata,
  DEFAULT_OG_IMAGE,
  NOINDEX_METADATA,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

function resolveCreatorFromParams(params?: { handle?: string }) {
  let rawHandle = params?.handle || '';
  try {
    rawHandle = decodeURIComponent(rawHandle);
  } catch {}
  return listAllCreators({ handle: rawHandle })[0];
}

export async function generateMetadata({
  params,
}: {
  params: { handle: string };
}): Promise<Metadata> {
  const creator = resolveCreatorFromParams(params);
  if (!creator) {
    return {
      title: 'Creator Not Found',
      ...NOINDEX_METADATA,
    };
  }

  const cleanBio = (creator.bio || '').trim();
  const monthlyLabel = `$${Number(creator.monthlyPrice || 9.99).toFixed(2)}/mo`;
  const description =
    cleanBio.length > 0
      ? `${cleanBio.slice(0, 120)}${cleanBio.length > 120 ? '...' : ''} Subscribe from ${monthlyLabel} on ${SITE_NAME}.`
      : `Subscribe to ${creator.name} (@${creator.handle}) on ${SITE_NAME} for exclusive ${creator.category} photos, 4K videos, custom requests, and 1-on-1 chat from ${monthlyLabel}.`;

  const imageUrl =
    creator.avatar && (creator.avatar.startsWith('http') || creator.avatar.startsWith('/'))
      ? creator.avatar
      : DEFAULT_OG_IMAGE;

  return buildPublicMetadata({
    title: `${creator.name} (@${creator.handle}) — ${creator.category} Creator`,
    description,
    path: `/creator/${encodeURIComponent(creator.handle)}`,
    imageUrl,
    type: 'profile',
    keywords: [
      creator.name,
      `@${creator.handle}`,
      `${creator.name} exclusive content`,
      `${creator.name} ${SITE_NAME}`,
      `${creator.category} creator`,
      `subscribe to ${creator.name}`,
      `${creator.name} custom requests`,
      `${creator.name} private chat`,
    ],
  });
}

export default function CreatorProfileLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { handle: string };
}) {
  const creator = resolveCreatorFromParams(params);
  if (!creator) {
    return children;
  }

  const profileUrl = `${SITE_URL}/creator/${encodeURIComponent(creator.handle)}`;
  const profileImage =
    creator.avatar && /^https?:\/\//i.test(creator.avatar)
      ? creator.avatar
      : creator.avatar?.startsWith('/')
      ? `${SITE_URL}${creator.avatar}`
      : `${SITE_URL}${DEFAULT_OG_IMAGE}`;

  const profileJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${profileUrl}#profilepage`,
        url: profileUrl,
        name: `${creator.name} (@${creator.handle}) | ${SITE_NAME}`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: {
          '@type': 'Person',
          name: creator.name,
          alternateName: `@${creator.handle}`,
          description: creator.bio || `Verified ${creator.category} creator on ${SITE_NAME}.`,
          image: profileImage,
          url: profileUrl,
          interactionStatistic: [
            {
              '@type': 'InteractionCounter',
              interactionType: 'https://schema.org/FollowAction',
              userInteractionCount: Number(creator.followersCount || 0),
            },
            {
              '@type': 'InteractionCounter',
              interactionType: 'https://schema.org/LikeAction',
              userInteractionCount: Number(creator.likesCount || 0),
            },
          ],
          makesOffer: {
            '@type': 'Offer',
            name: `${creator.name} Monthly VIP Subscription`,
            price: Number(creator.monthlyPrice || 9.99).toFixed(2),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: profileUrl,
          },
        },
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Creators', path: '/creators' },
        { name: `${creator.name} (@${creator.handle})`, path: `/creator/${encodeURIComponent(creator.handle)}` },
      ]),
    ],
  };

  return (
    <>
      <JsonLd data={profileJsonLd} />
      {children}
    </>
  );
}
