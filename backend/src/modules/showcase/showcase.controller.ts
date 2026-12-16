import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Post, Query } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { Throttle } from '@nestjs/throttler';
import { IsNull, Not, Repository } from 'typeorm';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequestContext } from '../../shared/interfaces';
import { User } from '../users/entities/user.entity';
import { SubmitReviewDto } from './dto/submit-review.dto';
import { ShowcaseReview } from './entities/showcase-review.entity';

@Controller('showcase')
export class ShowcaseController {
  constructor(
    @InjectRepository(ShowcaseReview)
    private readonly reviews: Repository<ShowcaseReview>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  @Get('reviews')
  @Public()
  async listReviews(@Query('page') pageInput?: string, @Query('pageSize') pageSizeInput?: string) {
    const page = pageInput === undefined ? 1 : Number(pageInput);
    const pageSize = pageSizeInput === undefined ? 3 : Number(pageSizeInput);
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 12) {
      throw new BadRequestException('page must be a positive integer and pageSize must be between 1 and 12');
    }
    const [reviews, total] = await this.reviews.findAndCount({
      where: [
        { isSample: true },
        { isSample: false, approvedAt: Not(IsNull()), consentRecordedAt: Not(IsNull()) },
      ],
      order: { displayOrder: 'ASC', id: 'ASC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { data: reviews.map(({ slug, reviewType, perspective, headline, quote, isSample, reviewerName, reviewerTitle, reviewerOrganization }) => ({
      slug,
      reviewType,
      perspective,
      headline,
      quote,
      isSample,
      reviewerName: isSample ? null : reviewerName,
      reviewerTitle: isSample ? null : reviewerTitle,
      reviewerOrganization: isSample ? null : reviewerOrganization,
    })), meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
  }

  @Post('reviews')
  @Throttle({ default: { limit: 10, ttl: 3600000 } })
  async submitReview(@CurrentUser() context: RequestContext, @Body() dto: SubmitReviewDto) {
    const user = await this.users.findOne({ where: { id: context.userId } });
    if (!user || user.status !== 'active' || !user.emailVerifiedAt) throw new NotFoundException('Account is unavailable');
    if (await this.reviews.exists({ where: { submittedByUserId: user.id } })) {
      throw new ConflictException('You have already submitted a review');
    }
    const headline = dto.headline.trim();
    const quote = dto.quote.trim();
    const title = dto.reviewerTitle?.trim() || null;
    if (headline.length < 8 || quote.length < 40) throw new BadRequestException('Review text is too short');
    const row = this.reviews.create({
      slug: `review-${randomUUID()}`,
      reviewType: dto.reviewType,
      perspective: title || 'TaskForge member',
      headline,
      quote,
      reviewerName: `${user.firstName} ${user.lastName}`.trim(),
      reviewerTitle: title,
      reviewerOrganization: null,
      submittedByUserId: user.id,
      isSample: false,
      consentRecordedAt: new Date(),
      approvedAt: null,
      displayOrder: 100,
    });
    try {
      await this.reviews.save(row);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') throw new ConflictException('You have already submitted a review');
      throw error;
    }
    return { status: 'pending', message: 'Your review was submitted and will appear after approval.' };
  }
}
