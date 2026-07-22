import { Test } from '@nestjs/testing';
import { PortfolioService } from './portfolio.service';
import { InvestmentsService } from '../investments/investments.service';

describe('PortfolioService', () => {
  let portfolioService: PortfolioService;
  let investmentsService: jest.Mocked<InvestmentsService>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        PortfolioService,
        {
          provide: InvestmentsService,
          useValue: { findAllForUser: jest.fn() },
        },
      ],
    }).compile();

    portfolioService = moduleRef.get(PortfolioService);
    investmentsService = moduleRef.get(InvestmentsService);
  });

  it('returns zeroed values when the user has no investments', async () => {
    investmentsService.findAllForUser.mockResolvedValue([]);

    const summary = await portfolioService.getSummary('user-1');

    expect(summary).toEqual({
      totalInvested: 0,
      currentValue: 0,
      profit: 0,
      profitPercentage: 0,
    });
  });

  it('aggregates invested amounts, current values, profit and profit percentage', async () => {
    investmentsService.findAllForUser.mockResolvedValue([
      { investedAmount: 10000, currentValue: 12500 } as any,
      { investedAmount: 40000, currentValue: 49500 } as any,
    ]);

    const summary = await portfolioService.getSummary('user-1');

    expect(summary).toEqual({
      totalInvested: 50000,
      currentValue: 62000,
      profit: 12000,
      profitPercentage: 24,
    });
  });

  it('handles a net loss with a negative profit percentage', async () => {
    investmentsService.findAllForUser.mockResolvedValue([
      { investedAmount: 1000, currentValue: 800 } as any,
    ]);

    const summary = await portfolioService.getSummary('user-1');

    expect(summary.profit).toEqual(-200);
    expect(summary.profitPercentage).toEqual(-20);
  });
});
