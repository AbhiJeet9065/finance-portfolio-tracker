import { Injectable } from '@nestjs/common';
import { InvestmentsService } from '../investments/investments.service';

@Injectable()
export class PortfolioService {
  constructor(private readonly investmentsService: InvestmentsService) {}

  async getSummary(userId: string) {
    const investments = await this.investmentsService.findAllForUser(userId);

    const totalInvested = investments.reduce((sum, inv) => sum + inv.investedAmount, 0);
    const currentValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
    const profit = currentValue - totalInvested;
    const profitPercentage = totalInvested > 0 ? (profit / totalInvested) * 100 : 0;

    return {
      totalInvested: round2(totalInvested),
      currentValue: round2(currentValue),
      profit: round2(profit),
      profitPercentage: round2(profitPercentage),
    };
  }
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
