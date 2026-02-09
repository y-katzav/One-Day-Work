import { IsString, IsNumber, IsOptional, IsArray, Min, Max } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class CreateWorkerDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Experienced barista and kitchen helper', required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  photoUrl?: string;

  @ApiProperty({ example: 15 })
  @IsNumber()
  @Min(10)
  @Max(100)
  hourlyRateMin: number;

  @ApiProperty({ example: 25 })
  @IsNumber()
  @Min(1)
  @Max(100)
  travelRadiusKm: number;

  @ApiProperty({ type: [String], required: false })
  @IsArray()
  @IsOptional()
  skillIds?: string[];
}

export class UpdateWorkerDto extends PartialType(CreateWorkerDto) {}
