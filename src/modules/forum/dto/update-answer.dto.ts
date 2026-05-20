import { PartialType } from '@nestjs/mapped-types';
import { CreateAnswerDto } from './create-answer.dto';

export class UpdateAnswerDto extends PartialType(CreateAnswerDto) {} // This allows all fields from CreateAnswerDto to be optional in UpdateAnswerDto, which is suitable for update operations.