import dynamic from 'next/dynamic';

const AiImageStudio = dynamic(() =>
  import('@/src/components/cms/AiImageStudio').then((m) => m.AiImageStudio)
);

export const metadata = {
  title: 'AI Image Studio | miordr CMS',
  description: 'AI-powered product photography engine: background removal, auto enhancement, scene synthesis, and multi-variation store assets.',
};

export default function AiImageStudioPage() {
  return <AiImageStudio />;
}
