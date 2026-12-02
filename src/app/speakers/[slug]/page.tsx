import SpeakerDetailClient from './SpeakerDetailClient';

type SpeakerPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function SpeakerDetailPage({ params }: SpeakerPageProps) {
  const { slug } = await params;

  return <SpeakerDetailClient slug={slug} />;
}
