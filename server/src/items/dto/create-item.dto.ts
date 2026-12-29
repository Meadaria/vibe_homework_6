import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateItemDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Название должно быть строкой' })
  @MinLength(1, { message: 'Название не должно быть пустым' })
  @MaxLength(80, { message: 'Название не должно быть длиннее 80 символов' })
  name!: string;
}
