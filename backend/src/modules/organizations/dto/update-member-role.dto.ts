import { IsEnum } from 'class-validator';
import { Role } from '../../../shared/enums';

export class UpdateMemberRoleDto {
  @IsEnum(Role)
  role: Role;
}
