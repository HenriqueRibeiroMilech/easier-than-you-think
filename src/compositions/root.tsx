import { Composition, Folder, type CalculateMetadataFunction } from 'remotion';
import { AnimationLibraryDemo } from '../scenes/animation-library-demo.tsx';
import { CharacterMovementGallery } from '../scenes/character-movement-gallery.tsx';
import { CharacterReview } from '../scenes/character-review.tsx';
import { CharacterSpeechDemo } from '../scenes/character-speech-demo.tsx';
import {
  CharacterExpressions,
  CharacterRigControls,
  CharacterRigPlayground,
  characterRigPlaygroundSchema,
} from '../scenes/character-rig-demo.tsx';
import { PreviewScene } from '../scenes/preview-scene.tsx';
import { ObjectInteractionDemo } from '../scenes/object-interaction-demo.tsx';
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
      <Folder name="Desenvolvimento">
        <Composition
          id="CharacterVectorReview"
          component={CharacterReview}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={300}
        />
        <Composition
          id="CharacterRigControls"
          component={CharacterRigControls}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={480}
        />
        <Composition
          id="CharacterExpressions"
          component={CharacterExpressions}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={330}
        />
        <Composition
          id="CharacterRigPlayground"
          component={CharacterRigPlayground}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={30}
          schema={characterRigPlaygroundSchema}
          defaultProps={{
            view: 'three-quarter',
            expression: 'debochado',
            headTilt: 0,
            gazeX: 0,
            gazeY: 0,
            eyeOpeningOffset: 0,
            blink: 0,
            billOpeningOffset: 0,
            wingRight: 0,
            wingLeft: 0,
          }}
        />
        <Composition
          id="CharacterMovementGallery"
          component={CharacterMovementGallery}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={600}
        />
        <Composition
          id="CharacterSpeechDemo"
          component={CharacterSpeechDemo}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={390}
        />
        <Composition
          id="ObjectInteractionDemo"
          component={ObjectInteractionDemo}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={210}
        />
        <Composition
          id="ObjectInteractionPortrait"
          component={ObjectInteractionDemo}
          fps={30}
          width={1080}
          height={1920}
          durationInFrames={210}
        />
        <Composition
          id="AnimationLibraryDemo"
          component={AnimationLibraryDemo}
          fps={30}
          width={1920}
          height={1080}
          durationInFrames={300}
        />
      </Folder>
    </>
  );
}
