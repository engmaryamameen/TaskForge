import { Body, Controller, Delete, Get, Put } from '@nestjs/common';
import { IsString, MaxLength } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { OrgScoped } from '../../common/decorators/org-scoped.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../shared/enums';
import { RequestContext } from '../../shared/interfaces';
import { SlackService } from './slack.service';

class ConnectSlackDto {
  @IsString()
  @MaxLength(500)
  webhookUrl: string;
}

@OrgScoped()
@Controller('integrations/slack')
export class SlackController {
  constructor(private readonly slack: SlackService) {}

  @Get()
  status(@CurrentUser() user: RequestContext) {
    return this.slack.status(user.organizationId!);
  }

  @Roles(Role.ADMIN)
  @Put()
  connect(@CurrentUser() user: RequestContext, @Body() dto: ConnectSlackDto) {
    return this.slack.connect(user.organizationId!, dto.webhookUrl);
  }

  @Roles(Role.ADMIN)
  @Delete()
  disconnect(@CurrentUser() user: RequestContext) {
    return this.slack.disconnect(user.organizationId!);
  }
}
