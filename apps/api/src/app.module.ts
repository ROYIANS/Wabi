import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { HabitsModule } from './habits/habits.module';
import { WeightModule } from './weight/weight.module';
import { MoodModule } from './mood/mood.module';
import { ExerciseModule } from './exercise/exercise.module';
import { ScheduleModule } from './schedule/schedule.module';
import { MomentsModule } from './moments/moments.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    UsersModule,
    HabitsModule,
    WeightModule,
    MoodModule,
    ExerciseModule,
    ScheduleModule,
    MomentsModule,
    NotificationsModule,
    AiModule,
  ],
})
export class AppModule {}
