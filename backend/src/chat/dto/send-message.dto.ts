import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({ example: 'Hello! Looking forward to the shift.' })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content: string;
}
