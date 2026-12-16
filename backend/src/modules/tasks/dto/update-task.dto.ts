import { PartialType, OmitType } from '@nestjs/mapped-types';
import { IsOptional, ValidateIf, IsUUID, IsString, MaxLength, Matches } from 'class-validator';
import { CreateTaskDto } from './create-task.dto';

/** Allows `assignedTo: null` to clear assignee (PartialType + UUID rejects null). */
export class UpdateTaskDto extends PartialType(OmitType(CreateTaskDto, ['assignedTo', 'githubIssueUrl'] as const)) {
  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== undefined && v !== '')
  @IsUUID()
  assignedTo?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/issues\/[1-9][0-9]*\/?$/, {
    message: 'GitHub issue link must be a github.com issue URL',
  })
  githubIssueUrl?: string | null;
}
