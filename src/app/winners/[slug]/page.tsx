import WinnerDetailClient from './WinnerDetailClient';

type WinnerPageProps = {
  params: Promise<{
    slug?: string | string[];
  }>;
};

export default async function WinnerDetailPage({ params }: WinnerPageProps) {
  const resolvedParams = await params;
  const slug = Array.isArray(resolvedParams.slug)
    ? (resolvedParams.slug[0] ?? '')
    : (resolvedParams.slug ?? '');

  return <WinnerDetailClient slug={slug} />;
}
