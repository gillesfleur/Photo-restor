import { PromptTemplate } from "./services/geminiService";

export const DEFAULT_PROMPTS: PromptTemplate[] = [
  {
    id: 'classic-restore',
    name: 'Classic Restoration',
    description: 'Fixes scratches, tears, and aging marks while preserving original details.',
    prompt: 'Restore this old photo, fix scratches, tears, and aging marks. Improve clarity while maintaining the authentic historical feel.',
    beforeImage: 'https://picsum.photos/seed/old1/400/400?grayscale',
    afterImage: 'https://picsum.photos/seed/old1/400/400',
    category: 'restoration'
  },
  {
    id: 'vibrant-color',
    name: 'AI Colorization',
    description: 'Brings black and white photos to life with realistic, vibrant colors.',
    prompt: 'Colorize this black and white photo with realistic and vibrant colors. Ensure skin tones and environments look natural.',
    beforeImage: 'https://picsum.photos/seed/bw1/400/400?grayscale',
    afterImage: 'https://picsum.photos/seed/bw1/400/400',
    category: 'colorization'
  },
  {
    id: 'face-enhance',
    name: 'Portrait Enhancer',
    description: 'Specifically focuses on sharpening facial features and removing blur.',
    prompt: 'Enhance the facial features in this photo. Sharpen the eyes, skin texture, and hair while removing motion blur.',
    beforeImage: 'https://picsum.photos/seed/face1/400/400?blur=5',
    afterImage: 'https://picsum.photos/seed/face1/400/400',
    category: 'enhancement'
  }
];
