import { BadRequestException, Controller, Delete, Get, Post, Query, Redirect } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { OrgScoped } from '../../common/decorators/org-scoped.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequestContext } from '../../shared/interfaces';
import { GithubService } from './github.service';

@Controller('integrations/github')
export class GithubController {
  constructor(private readonly github: GithubService) {}

  @OrgScoped()
  @Get()
  status(@CurrentUser() user: RequestContext) {
    return this.github.status(user.organizationId!, user.userId);
  }

  @OrgScoped()
  @Post('start')
  start(@CurrentUser() user: RequestContext) {
    return this.github.start(user.organizationId!, user.userId);
  }

  @Public()
  @Get('callback')
  @Redirect()
  async callback(@Query('code') code: string, @Query('state') state: string) {
    if (!code || !state) throw new BadRequestException('GitHub authorization was not completed');
    await this.github.callback(code, state);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    return { url: `${new URL(frontendUrl).origin}/settings?github=connected`, statusCode: 302 };
  }

  @OrgScoped()
  @Delete()
  disconnect(@CurrentUser() user: RequestContext) {
    return this.github.disconnect(user.organizationId!, user.userId);
  }

  @OrgScoped()
  @Get('repositories')
  repositories(@CurrentUser() user: RequestContext) {
    return this.github.repositories(user.organizationId!, user.userId);
  }

  @OrgScoped()
  @Get('issues')
  issues(@CurrentUser() user: RequestContext, @Query('owner') owner: string, @Query('repo') repo: string) {
    return this.github.issues(user.organizationId!, user.userId, owner, repo);
  }
}
