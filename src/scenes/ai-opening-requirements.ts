import type { SceneRequirements } from '../compositions/storyboard-plan.ts';

export const aiOpeningRequirements = {
  'ai-print-contradiction': {
    texts: [
      'chatbot',
      'simulation',
      'diagnosis',
      'witness',
      'paper-evidence',
      'guide',
      'voice-diagnosis',
      'voice-punchline',
    ],
    orderedEvents: [
      ['voice-start', 'tray-cut', 'reaction-cut', 'punchline', 'witness'],
      ['tray-start', 'paper-visible', 'tray-stop', 'reaction-cut'],
    ],
  },
  'ai-token-definition': {
    texts: [
      'chatbot',
      'model-title',
      'phrase',
      'next-piece',
      'example',
      'paper-word',
      'possible',
      'definition-title',
      'definition-text',
      'guide',
      'voice-bridge',
      'voice-prediction',
      'voice-definition',
    ],
    orderedEvents: [
      ['rail-start', 'rail-stop', 'piece', 'definition'],
      ['voice-start', 'prediction', 'definition'],
    ],
  },
} satisfies Record<string, SceneRequirements>;
