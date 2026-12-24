import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { CreateInquiryDto } from './create-inquiry.dto';

export class UpdateInquiryDto extends PartialType(CreateInquiryDto) {
  @IsString()
  @IsOptional()
  @IsIn(['new', 'read', 'replied'])
  status?: string;
}
