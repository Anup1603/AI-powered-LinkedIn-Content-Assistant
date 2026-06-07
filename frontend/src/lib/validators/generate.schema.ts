import { z } from "zod";

import { POST_FORMAT, TONE } from "@/lib/constants";

const postFormatValues = Object.values(POST_FORMAT) as [
  (typeof POST_FORMAT)[keyof typeof POST_FORMAT],
  ...(typeof POST_FORMAT)[keyof typeof POST_FORMAT][],
];

const toneValues = Object.values(TONE) as [
  (typeof TONE)[keyof typeof TONE],
  ...(typeof TONE)[keyof typeof TONE][],
];

export const generatePostSchema = z.object({
  input: z
    .string()
    .trim()
    .min(10, "Add at least 10 characters so the generator has enough context.")
    .max(6000, "Keep the prompt under 6,000 characters."),
  format: z.enum(postFormatValues),
  tone: z.enum(toneValues),
  variationCount: z.number().int().min(1).max(5),
  useKnowledgeBase: z.boolean(),
});

export type GeneratePostFormValues = z.infer<typeof generatePostSchema>;
