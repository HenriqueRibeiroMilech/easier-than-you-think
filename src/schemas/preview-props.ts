import { z } from 'zod';

export const previewPropsSchema = z.object({
  language: z.enum(['pt-BR', 'en-US', 'es']),
});

export type PreviewProps = z.infer<typeof previewPropsSchema>;
