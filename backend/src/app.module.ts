import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiModule } from './ai/ai.module';
import { AiSettingsModule } from './ai-settings/ai-settings.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AssetsModule } from './assets/assets.module';
import { AuthModule } from './auth/auth.module';
import { BrandProfileModule } from './brand-profile/brand-profile.module';
import { CalendarModule } from './calendar/calendar.module';
import { CommonModule } from './common/common.module';
import { ContentModule } from './content/content.module';
import { HealthModule } from './health/health.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { LinkedinModule } from './linkedin/linkedin.module';
import { UsersModule } from './users/users.module';
import { VisualAssetsModule } from './visual-assets/visual-assets.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CommonModule,
    AuthModule,
    HealthModule,
    BrandProfileModule,
    KnowledgeModule,
    AiModule,
    AiSettingsModule,
    ContentModule,
    CalendarModule,
    VisualAssetsModule,
    LinkedinModule,
    UsersModule,
    AssetsModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
