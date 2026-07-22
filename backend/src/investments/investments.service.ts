import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Investment } from './investment.entity';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { UpdateInvestmentDto } from './dto/update-investment.dto';
import { QueryInvestmentDto } from './dto/query-investment.dto';

@Injectable()
export class InvestmentsService {
  constructor(
    @InjectRepository(Investment)
    private readonly investmentsRepository: Repository<Investment>,
  ) {}

  async create(userId: string, dto: CreateInvestmentDto): Promise<Investment> {
    const investment = this.investmentsRepository.create({ ...dto, userId });
    return this.investmentsRepository.save(investment);
  }

  async findAll(userId: string, query: QueryInvestmentDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sortBy = query.sortBy ?? 'createdAt';
    const order = query.order ?? 'DESC';

    const qb = this.investmentsRepository
      .createQueryBuilder('investment')
      .where('investment.user_id = :userId', { userId });

    if (query.investmentType) {
      qb.andWhere('investment.investment_type = :investmentType', {
        investmentType: query.investmentType,
      });
    }

    if (query.search) {
      qb.andWhere('investment.investment_name ILIKE :search', { search: `%${query.search}%` });
    }

    qb.orderBy(`investment.${sortBy}`, order)
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 0,
      },
    };
  }

  async findOne(userId: string, id: string): Promise<Investment> {
    const investment = await this.investmentsRepository.findOne({ where: { id, userId } });
    if (!investment) {
      throw new NotFoundException('Investment not found');
    }
    return investment;
  }

  async update(userId: string, id: string, dto: UpdateInvestmentDto): Promise<Investment> {
    const investment = await this.findOne(userId, id);
    Object.assign(investment, dto);
    return this.investmentsRepository.save(investment);
  }

  async remove(userId: string, id: string): Promise<void> {
    const investment = await this.findOne(userId, id);
    await this.investmentsRepository.remove(investment);
  }

  async findAllForUser(userId: string): Promise<Investment[]> {
    return this.investmentsRepository.find({ where: { userId } });
  }
}
