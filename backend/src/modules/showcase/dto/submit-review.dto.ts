import { Equals, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class SubmitReviewDto {
  @IsIn(['planning', 'collaboration', 'delivery'])
  reviewType!: 'planning' | 'collaboration' | 'delivery';

  @IsString()
  @MinLength(8)
  @MaxLength(120)
  headline!: string;

  @IsString()
  @MinLength(40)
  @MaxLength(2000)
  quote!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  reviewerTitle?: string;

  @Equals(true)
  consentToPublish!: true;
}
