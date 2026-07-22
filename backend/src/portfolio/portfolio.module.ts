import { Module } from '@nestjs/common';
import { InvestmentsModule } from '../investments/investments.module';
import { PortfolioController } from './portfolio.controller';
import { PortfolioService } from './portfolio.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [InvestmentsModule, AuthModule],
  controllers: [PortfolioController],
  providers: [PortfolioService],
})
export class PortfolioModule {}
