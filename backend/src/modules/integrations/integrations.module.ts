import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SlackConnection } from './entities/slack-connection.entity';
import { SlackService } from './slack.service';
import { SlackController } from './slack.controller';
import { SlackPublisherListener } from './slack-publisher.listener';
import { QueueProducerModule } from '../../infrastructure/queue/queue-producer.module';
import { GithubConnection } from './entities/github-connection.entity';
import { Membership } from '../organizations/entities/membership.entity';
import { GithubService } from './github.service';
import { GithubController } from './github.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SlackConnection, GithubConnection, Membership]), QueueProducerModule],
  controllers: [SlackController, GithubController],
  providers: [SlackService, SlackPublisherListener, GithubService],
  exports: [SlackService, GithubService],
})
export class IntegrationsModule {}
