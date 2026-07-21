import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Rating, RatingDocument } from './schemas/rating.schema';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  private readonly logger = new Logger(RatingsService.name);

  constructor(
    @InjectModel(Rating.name) private ratingModel: Model<RatingDocument>,
  ) {}

  async create(dto: CreateRatingDto): Promise<RatingDocument> {
    const existing = await this.ratingModel
      .findOne({ ticketId: dto.ticketId })
      .exec();
    if (existing) {
      throw new ConflictException('This ticket has already been rated');
    }

    const rating = new this.ratingModel({
      clientId: dto.clientId,
      agentId: dto.agentId,
      ticketId: dto.ticketId,
      rating: dto.rating,
      comment: dto.comment,
    });

    const saved = await rating.save();
    this.logger.log(`Rating created for ticket ${dto.ticketId}`);
    return saved;
  }

  async findByAgent(agentId: string): Promise<RatingDocument[]> {
    if (!Types.ObjectId.isValid(agentId)) {
      throw new NotFoundException('Invalid agent id');
    }
    return this.ratingModel.find({ agentId }).sort({ createdAt: -1 }).exec();
  }

  async getAverageForAgent(
    agentId: string,
  ): Promise<{ average: number; count: number }> {
    if (!Types.ObjectId.isValid(agentId)) {
      return { average: 0, count: 0 };
    }

    const result = await this.ratingModel.aggregate([
      { $match: { agentId: new Types.ObjectId(agentId) } },
      {
        $group: {
          _id: null,
          average: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (result.length === 0) {
      return { average: 0, count: 0 };
    }

    const item = result[0] as { average: number; count: number };
    return {
      average: Math.round(item.average * 10) / 10,
      count: item.count,
    };
  }
}
