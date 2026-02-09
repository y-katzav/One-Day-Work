import { IsString, IsNumber, IsEnum, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class CreateBusinessDto {
  @ApiProperty({ example: 'Sweet Bakery' })
  @IsString()
  name: string;

  @ApiProperty({ enum: ['bakery', 'cafe', 'restaurant', 'retail', 'supermarket', 'warehouse', 'event_venue', 'catering', 'hotel', 'cleaning', 'construction', 'other'] })
  @IsEnum(['bakery', 'cafe', 'restaurant', 'retail', 'supermarket', 'warehouse', 'event_venue', 'catering', 'hotel', 'cleaning', 'construction', 'other'])
  category: any;

  @ApiProperty({ example: 'A cozy bakery in downtown', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: '123 Main St, New York, NY 10001' })
  @IsString()
  address: string;

  @ApiProperty({ example: 40.7128 })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: -74.006 })
  @IsNumber()
  longitude: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  logoUrl?: string;
}

export class UpdateBusinessDto extends PartialType(CreateBusinessDto) {}
