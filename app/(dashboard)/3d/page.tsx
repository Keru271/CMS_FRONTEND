import dynamic from 'next/dynamic';

const ThreeDStudio = dynamic(() =>
  import('@/src/components/cms/ThreeDStudio').then((m) => m.ThreeDStudio)
);

export const metadata = {
  title: '3D AI Modeling Studio | miordr CMS',
  description: 'Synthesize interactive 3D product models from 4-5 multi-angle captures with AR QuickLook support.',
};

export default function ThreeDPage() {
  return <ThreeDStudio />;
}
