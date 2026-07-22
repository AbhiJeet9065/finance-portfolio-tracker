import { IsDateString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateInvestmentDto {
  @IsNotEmpty()
  investmentName: string;

  @IsNotEmpty()
  investmentType: string;

  @IsNumber()
  @Min(0)
  investedAmount: number;

  @IsNumber()
  @Min(0)
  currentValue: number;

  @IsDateString()
  purchaseDate: string;
}
