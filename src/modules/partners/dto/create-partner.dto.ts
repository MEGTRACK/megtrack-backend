import { IsEmail, IsIn, IsOptional, IsString, Length } from 'class-validator';

const VOLUMES = ['Under 1,000', '1,000 – 10,000', '10,000 – 50,000', 'Over 50,000'];
const FORMATS = ['Manifest file', 'API', 'Not sure yet'];

export class CreatePartnerDto {
  @IsString()
  @Length(2, 120)
  company: string;

  @IsString()
  @Length(2, 80)
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  cities?: string;

  @IsOptional()
  @IsIn(VOLUMES)
  monthlyVolume?: string;

  @IsOptional()
  @IsIn(FORMATS)
  dataFormat?: string;
}

export class UpdatePartnerStatusDto {
  @IsIn(['new', 'contacted', 'onboarding', 'active', 'rejected'])
  status: string;

  @IsOptional()
  @IsString()
  notes?: string;
}