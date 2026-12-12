import { useEntrance } from '../animations/enter.ts';
import { BrandDuck } from '../components/brand-duck.tsx';
import type { PreviewProps } from '../schemas/preview-props.ts';
import { BrandCard } from '../templates/brand-card.tsx';

const previewCopy = {
  'pt-BR': {
    title: 'Prévia técnica',
    description: 'Motor de edição',
    note: 'Pato a postos!',
  },
  'en-US': {
    title: 'Technical preview',
    description: 'Video editing engine',
    note: 'Duck on standby!',
  },
  es: {
    title: 'Vista técnica',
    description: 'Motor de edición',
    note: '¡Pato listo!',
  },
} satisfies Record<
  PreviewProps['language'],
  { title: string; description: string; note: string }
>;

export function PreviewScene({ language }: PreviewProps) {
  const progress = useEntrance(0.5);

  return (
    <BrandCard language={language} {...previewCopy[language]}>
      <BrandDuck
        style={{
          opacity: progress,
          transform: `translateY(${(1 - progress) * 32}px)`,
          maxHeight: 850,
        }}
      />
    </BrandCard>
  );
}
