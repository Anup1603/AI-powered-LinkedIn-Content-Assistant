import { Module } from '@nestjs/common';
import { KnowledgeModule } from '../knowledge/knowledge.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { GeminiProvider } from './providers/gemini.provider';
import { OpenAiCompatibleProvider } from './providers/openai-compatible.provider';
import { ProviderResolverService } from './providers/provider-resolver.service';

@Module({
  imports: [KnowledgeModule],
  controllers: [AiController],
  providers: [
    AiService,
    GeminiProvider,
    OpenAiCompatibleProvider,
    ProviderResolverService,
  ],
})
export class AiModule {}
