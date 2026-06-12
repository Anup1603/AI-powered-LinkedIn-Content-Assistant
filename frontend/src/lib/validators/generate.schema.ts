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
  // Topics/ideas are optional — leave empty and use "Suggest topics", or type
  // your own (≥10 chars). The Generate action stays disabled while empty, so the
  // backend (which requires a non-empty input) is never called with an empty value.
  input: z
    .string()
    .trim()
    .max(6000, "Keep the prompt under 6,000 characters.")
    .refine((value) => value.length === 0 || value.length >= 10, {
      message: "Add at least 10 characters, or pick a suggested topic.",
    }),
  format: z.enum(postFormatValues),
  tone: z.enum(toneValues),
  variationCount: z.number().int().min(1).max(5),
  useKnowledgeBase: z.boolean(),
});

export type GeneratePostFormValues = z.infer<typeof generatePostSchema>;
