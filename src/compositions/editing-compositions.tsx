import {
  Composition,
  Folder,
  getStaticFiles,
  type CalculateMetadataFunction,
} from 'remotion';
import { EditingDemo } from '../scenes/editing-demo.tsx';
import {
  editingDemoSchema,
  editingExamples,
  type EditingDemoProps,
} from '../schemas/editing-demo.ts';
import { editingDemoAudio } from './editing-demo-assets.ts';

const calculateMetadata: CalculateMetadataFunction<EditingDemoProps> = ({
  props,
}) => {
  const validated = editingDemoSchema.parse(props);
  if (validated.example === 'all' || validated.example === 'audio') {
    const assets = new Set(getStaticFiles().map(({ name }) => name));
    for (const path of Object.values(editingDemoAudio)) {
      if (!assets.has(path))
        throw new Error(`Mídia da demonstração ausente: "${path}".`);
    }
  }
  return {
    durationInFrames:
      validated.exampleFrames *
      (validated.example === 'all' ? editingExamples.length : 1),
  };
};

export function EditingCompositions() {
  return (
    <Folder name="EditingComponents">
      <Composition
        id="EditingLandscape"
        component={EditingDemo}
        width={1920}
        height={1080}
        fps={30}
        schema={editingDemoSchema}
        defaultProps={{
          example: 'all',
          exampleFrames: 90,
          effectFrames: 22,
          intensity: 1,
          offsetX: 0,
          offsetY: 0,
          tone: 'paper',
          imageFit: 'contain',
          text: 'O que mudou?',
          textEntrance: 'slide',
          annotationStyle: 'arrow',
          transition: 'crossfade',
          narrationVolume: 0.9,
          effectVolume: 0.45,
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="EditingPortrait"
        component={EditingDemo}
        width={1080}
        height={1920}
        fps={30}
        schema={editingDemoSchema}
        defaultProps={{
          example: 'all',
          exampleFrames: 90,
          effectFrames: 22,
          intensity: 1,
          offsetX: 0,
          offsetY: 0,
          tone: 'paper',
          imageFit: 'contain',
          text: 'O que mudou?',
          textEntrance: 'slide',
          annotationStyle: 'arrow',
          transition: 'crossfade',
          narrationVolume: 0.9,
          effectVolume: 0.45,
        }}
        calculateMetadata={calculateMetadata}
      />
    </Folder>
  );
}
