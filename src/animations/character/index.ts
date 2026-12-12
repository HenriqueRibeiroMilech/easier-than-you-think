export {
  composeDuckMotion,
  motionClip,
  type DuckMotion,
  type MotionContribution,
  type MotionOptions,
  type MotionCurve,
} from './motion.ts';
export {
  naturalBlink,
  breathe,
  changeGaze,
  tiltHead,
  waveWing,
  pointWing,
  explainWithWings,
  crossWings,
  shrug,
  wingsOnHips,
} from './gestures.ts';
export { walk, run, jump, sit, enterScene, exitScene } from './locomotion.ts';
export {
  judgmentLook,
  delayedReaction,
  doubleReaction,
  exaggeratedSurprise,
  indignation,
  disappointment,
  lookAtCamera,
  awkwardPause,
  reactToObject,
  anticipateReveal,
} from './reactions.ts';
export {
  compileDuckSpeech,
  duckSpeechTrackSchema,
  speechEventsFromMilliseconds,
  type DuckSpeechEvent,
  type DuckSpeechTrack,
  type TimestampSpeechEvent,
} from './speech.ts';
export {
  pointAtObject,
  samplePropTransfer,
  trackObject,
  type ObjectTarget,
} from './interactions.ts';
