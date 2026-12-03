import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateQuoteDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  company?: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsNotEmpty()
  fromCity: string;

  @IsString()
  @IsNotEmpty()
  toCity: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsNumber()
  @Min(0.1)
  weight: number;

  @IsString()
  @IsOptional()
  serviceType?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  who?: string;

  @IsOptional()
  @IsString({ each: true })
  services?: string[];
}

export class UpdateQuoteStatusDto {
  @IsString()
  @IsNotEmpty()
  status: string;
}