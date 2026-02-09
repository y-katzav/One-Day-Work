import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class NearbyShiftsDto {
  @ApiProperty({ example: 40.7128 })
  @Type(() => Number)
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: -74.006 })
  @Type(() => Number)
  @IsNumber()
  longitude: number;

  @ApiProperty({ example: 25, required: false })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  radiusKm?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  skillIds?: string;
}
