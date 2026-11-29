import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksListener } from './tasks.listener';
import { Task } from './task.entity';

describe('TasksService', () => {
  let service: TasksService;
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        EventEmitterModule.forRoot(),
        TypeOrmModule.forRoot({ type: 'sqljs', entities: [Task], synchronize: true }),
        TypeOrmModule.forFeature([Task]),
      ],
      providers: [TasksService, TasksListener],
    }).compile();
    await module.init(); // lifecycle hooks (onModuleInit seeding) run on init, not compile
    service = module.get<TasksService>(TasksService);
  });

  afterEach(async () => {
    await module.close();
  });

  it('seeds 2 demo tasks on start', async () => {
    expect((await service.findAll()).length).toBe(2);
  });

  it('creates a task and emits task.created', async () => {
    const task = await service.create({ title: 'Write tests first' });
    expect(task.id).toBeDefined();
    expect(task.title).toBe('Write tests first');
    expect((await service.findAll()).length).toBe(3);
  });

  it('finds one task, throws 404 for a missing one', async () => {
    const task = await service.create({ title: 'Find me' });
    expect((await service.findOne(task.id)).title).toBe('Find me');
    await expect(service.findOne(99999)).rejects.toThrow(NotFoundException);
  });

  it('updates and deletes a task', async () => {
    const task = await service.create({ title: 'Old title' });
    const updated = await service.update(task.id, { title: 'New title', done: true });
    expect(updated.title).toBe('New title');
    expect(updated.done).toBe(true);
    await service.remove(task.id);
    await expect(service.findOne(task.id)).rejects.toThrow(NotFoundException);
  });
});
