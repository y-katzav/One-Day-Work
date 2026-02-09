import { IsString, IsNumber, IsOptional, IsArray, IsEnum, IsDateString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateShiftDto {
  @ApiProperty({ example: 'Baker Assistant' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Help with morning bread production', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ type: [String], required: false })
  @IsArray()
  @IsOptional()
  requiredSkillIds?: string[];

  @ApiProperty({ example: '2024-01-15T06:00:00Z' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ example: '2024-01-15T14:00:00Z' })
  @IsDateString()
  endTime: string;

  @ApiProperty({ example: 20 })
  @IsNumber()
  @Min(10)
  @Max(100)
  hourlyRate: number;

  @ApiProperty({ example: 40.7128 })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: -74.006 })
  @IsNumber()
  longitude: number;

  @ApiProperty({ example: '123 Main St, New York, NY 10001' })
  @IsString()
  address: string;

  @ApiProperty({ enum: ['low', 'medium', 'high', 'critical'], required: false })
  @IsEnum(['low', 'medium', 'high', 'critical'])
  @IsOptional()
  urgencyLevel?: string;
}
