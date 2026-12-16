import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShowcaseReview } from './entities/showcase-review.entity';
import { ShowcaseController } from './showcase.controller';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShowcaseReview, User])],
  controllers: [ShowcaseController],
})
export class ShowcaseModule {}
