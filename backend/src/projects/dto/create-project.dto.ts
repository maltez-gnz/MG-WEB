import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;

  @IsUrl({ require_protocol: true })
  @IsOptional()
  imageUrl?: string;

  @IsUrl({ require_protocol: true })
  @IsOptional()
  projectUrl?: string;

  @IsInt()
  @IsOptional()
  serviceId?: number;
}
