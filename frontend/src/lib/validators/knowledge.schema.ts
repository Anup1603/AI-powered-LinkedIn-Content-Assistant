import { z } from "zod";

import { KNOWLEDGE_SOURCE_TYPE } from "@/lib/constants";

const sourceTypeValues = Object.values(KNOWLEDGE_SOURCE_TYPE) as [
  (typeof KNOWLEDGE_SOURCE_TYPE)[keyof typeof KNOWLEDGE_SOURCE_TYPE],
  ...(typeof KNOWLEDGE_SOURCE_TYPE)[keyof typeof KNOWLEDGE_SOURCE_TYPE][],
];

export const knowledgeSourceSchema = z
  .object({
    title: z.string().trim().min(2).max(120),
    type: z.enum(sourceTypeValues),
    rawText: z.string().trim().optional(),
    originalUrl: z.string().url().optional(),
  })
  .refine((value) => value.rawText || value.originalUrl, {
    message: "Provide pasted text or a source URL.",
    path: ["rawText"],
  });

export type KnowledgeSourceFormValues = z.infer<typeof knowledgeSourceSchema>;
