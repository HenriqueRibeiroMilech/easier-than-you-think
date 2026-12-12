import { Composition, type CalculateMetadataFunction } from 'remotion';
import { PreviewScene } from '../scenes/preview-scene.tsx';
import { EditingCompositions } from './editing-compositions.tsx';
import { StoryboardCompositions } from './storyboard-composition.tsx';
import {
  previewPropsSchema,
  type PreviewProps,
} from '../schemas/preview-props.ts';

const fps = 30;
const durationInFrames = 5 * fps;
const validatePreviewProps: CalculateMetadataFunction<PreviewProps> = ({
  props,
}) => ({
  props: previewPropsSchema.parse(props),
});

export function Root() {
  return (
    <>
      <Composition
        id="PreviewLandscape"
        component={PreviewScene}
        fps={fps}
        width={1920}
        height={1080}
        durationInFrames={durationInFrames}
        schema={previewPropsSchema}
        defaultProps={{ language: 'pt-BR' }}
        calculateMetadata={validatePreviewProps}
      />
      <Composition
        id="PreviewPortrait"
        component={PreviewScene}
        fps={fps}
        width={1080}
        height={1920}
        durationInFrames={durationInFrames}
        schema={previewPropsSchema}
        defaultProps={{ language: 'pt-BR' }}
        calculateMetadata={validatePreviewProps}
      />
      <StoryboardCompositions />
      <EditingCompositions />
    </>
  );
}
