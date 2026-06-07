# Data Model and Prisma Draft

This document is a first-pass schema plan. It should be converted into `backend/prisma/schema.prisma` when implementation begins.

## Core Entities

- User
- BrandProfile
- KnowledgeSource
- KnowledgeChunk
- Post
- PostVariation
- PostVersion
- Schedule
- LinkedInAccount
- PublishAttempt
- AIUsage
- VisualAsset
- ManualMetric

## Prisma Draft

```prisma
enum PostStatus {
  DRAFT
  SCHEDULED
  PUBLISHING
  PUBLISHED
  FAILED
  ARCHIVED
}

enum PostFormat {
  THOUGHT_LEADERSHIP
  STORYTELLING
  EDUCATIONAL
  HIRING
  ANNOUNCEMENT
  ENGAGEMENT
}

enum Tone {
  PROFESSIONAL
  CASUAL
  FOUNDER
  CORPORATE
  EDUCATIONAL
  MOTIVATIONAL
}

enum KnowledgeSourceType {
  RESUME
  PORTFOLIO
  BLOG
  COMPANY_INFO
  NOTES
  ARTICLE
  DOCUMENT
}

model User {
  id               String            @id @default(uuid())
  email            String            @unique
  name             String?
  createdAt        DateTime          @default(now())
  updatedAt        DateTime          @updatedAt
  brandProfile     BrandProfile?
  posts            Post[]
  knowledgeSources KnowledgeSource[]
  linkedinAccounts LinkedInAccount[]
  aiUsage          AIUsage[]
}

model BrandProfile {
  id             String   @id @default(uuid())
  userId         String   @unique
  headline       String?
  bio            String?
  audience       String?
  contentPillars String[]
  voiceRules     String?
  avoidRules     String?
  brandColors    String[]
  logoUrl        String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  user           User     @relation(fields: [userId], references: [id])
}

model KnowledgeSource {
  id           String              @id @default(uuid())
  userId       String
  type         KnowledgeSourceType
  title        String
  originalUrl  String?
  fileUrl      String?
  rawText      String?
  summary      String?
  createdAt    DateTime            @default(now())
  updatedAt    DateTime            @updatedAt
  user         User                @relation(fields: [userId], references: [id])
  chunks       KnowledgeChunk[]
}

model KnowledgeChunk {
  id          String          @id @default(uuid())
  sourceId    String
  chunkIndex  Int
  content     String
  embeddingId String?
  metadata    Json?
  createdAt   DateTime        @default(now())
  source      KnowledgeSource @relation(fields: [sourceId], references: [id])
}

model Post {
  id              String           @id @default(uuid())
  userId          String
  title           String?
  format          PostFormat
  tone            Tone
  status          PostStatus       @default(DRAFT)
  content         String
  scheduledFor    DateTime?
  publishedAt     DateTime?
  linkedinPostUrn String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
  user            User             @relation(fields: [userId], references: [id])
  variations      PostVariation[]
  versions        PostVersion[]
  publishAttempts PublishAttempt[]
  visualAssets    VisualAsset[]
  metrics         ManualMetric[]
}

model PostVariation {
  id        String   @id @default(uuid())
  postId    String
  label     String?
  content   String
  metadata  Json?
  createdAt DateTime @default(now())
  post      Post     @relation(fields: [postId], references: [id])
}

model PostVersion {
  id        String   @id @default(uuid())
  postId    String
  content   String
  reason    String?
  createdAt DateTime @default(now())
  post      Post     @relation(fields: [postId], references: [id])
}

model LinkedInAccount {
  id                 String   @id @default(uuid())
  userId             String
  linkedinMemberId   String?
  displayName        String?
  encryptedToken     String
  encryptedRefresh   String?
  tokenExpiresAt     DateTime?
  scopes             String[]
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
  user               User     @relation(fields: [userId], references: [id])
}

model PublishAttempt {
  id            String   @id @default(uuid())
  postId        String
  provider      String
  status        String
  requestBody   Json?
  responseBody  Json?
  errorMessage  String?
  createdAt     DateTime @default(now())
  post          Post     @relation(fields: [postId], references: [id])
}

model AIUsage {
  id           String   @id @default(uuid())
  userId       String
  provider     String
  model        String
  feature      String
  inputTokens  Int?
  outputTokens Int?
  costUsd      Decimal?
  createdAt    DateTime @default(now())
  user         User     @relation(fields: [userId], references: [id])
}

model VisualAsset {
  id        String   @id @default(uuid())
  postId    String?
  type      String
  url       String
  metadata  Json?
  createdAt DateTime @default(now())
  post      Post?    @relation(fields: [postId], references: [id])
}

model ManualMetric {
  id          String   @id @default(uuid())
  postId      String
  impressions Int?
  likes       Int?
  comments    Int?
  reposts     Int?
  notes       String?
  capturedAt  DateTime @default(now())
  post        Post     @relation(fields: [postId], references: [id])
}
```

## Notes

- Store embeddings either in pgvector columns later or in an external/local vector store.
- Store encrypted LinkedIn tokens only.
- Store AI usage for cost control from the beginning.
- Add organizations/workspaces only when the product moves beyond personal use.
