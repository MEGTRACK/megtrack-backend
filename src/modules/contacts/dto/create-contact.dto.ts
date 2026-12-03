import { IsEmail, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateContactDto {
  @IsString()
  @Length(2, 100)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsNotEmpty()
  message: string;
}

export class UpdateContactStatusDto {
  @IsString()
  @IsNotEmpty()
  status: string; // 'new' | 'read' | 'replied' | 'archived'
}