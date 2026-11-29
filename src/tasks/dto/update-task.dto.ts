import { PartialType } from '@nestjs/swagger';
import { CreateTaskDto } from './create-task.dto';

// PartialType: update DTO = create DTO with every field optional.
export class UpdateTaskDto extends PartialType(CreateTaskDto) {}
