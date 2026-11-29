import { Injectable, Logger, NotFoundException, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

// Service (provider): business logic. The repository is injected — dependency injection.
@Injectable()
export class TasksService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Task) private readonly repo: Repository<Task>,
    private readonly events: EventEmitter2,
  ) {}

  // Lifecycle hook: seed two demo tasks the first time the module starts.
  async onModuleInit() {
    if ((await this.repo.count()) === 0) {
      await this.repo.save([
        { title: 'Learn NestJS modules', description: 'Read docs/nestjs-study.md', done: true },
        { title: 'Try the guards', description: 'Login as admin, then DELETE a task', done: false },
      ]);
      this.logger.log('Seeded 2 demo tasks');
    }
  }
  onModuleDestroy() {
    this.logger.log('TasksModule shutting down');
  }

  findAll() {
    return this.repo.find();
  }
  async findOne(id: number) {
    const task = await this.repo.findOneBy({ id });
    if (!task) throw new NotFoundException(`Task #${id} not found`);
    return task;
  }
  async create(dto: CreateTaskDto) {
    const task = await this.repo.save(this.repo.create(dto));
    this.events.emit('task.created', task); // fire-and-forget event
    return task;
  }
  async update(id: number, dto: UpdateTaskDto) {
    const task = await this.findOne(id);
    return this.repo.save({ ...task, ...dto });
  }
  async remove(id: number) {
    const task = await this.findOne(id);
    await this.repo.remove(task);
    return { deleted: true, id };
  }
}
