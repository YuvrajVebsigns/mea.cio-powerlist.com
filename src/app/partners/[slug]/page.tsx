import PartnerDetailClient from './PartnerDetailClient';

type PartnerPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PartnerDetailPage({ params }: PartnerPageProps) {
  const { slug } = await params;

  return <PartnerDetailClient slug={slug} />;
}
