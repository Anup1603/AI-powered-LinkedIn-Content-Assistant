import { z } from "zod";

import { POST_FORMAT, POST_STATUS, TONE } from "@/lib/constants";

const postFormatValues = Object.values(POST_FORMAT) as [
  (typeof POST_FORMAT)[keyof typeof POST_FORMAT],
  ...(typeof POST_FORMAT)[keyof typeof POST_FORMAT][],
];

const toneValues = Object.values(TONE) as [
  (typeof TONE)[keyof typeof TONE],
  ...(typeof TONE)[keyof typeof TONE][],
];

const statusValues = Object.values(POST_STATUS) as [
  (typeof POST_STATUS)[keyof typeof POST_STATUS],
  ...(typeof POST_STATUS)[keyof typeof POST_STATUS][],
];

export const postSchema = z.object({
  title: z.string().trim().max(140).optional(),
  content: z.string().trim().min(1).max(3000),
  format: z.enum(postFormatValues),
  tone: z.enum(toneValues),
  status: z.enum(statusValues),
  scheduledFor: z.string().datetime().nullable().optional(),
});

export type PostFormValues = z.infer<typeof postSchema>;
