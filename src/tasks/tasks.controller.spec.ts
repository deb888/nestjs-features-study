import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

// Classic unit test: the controller is tested with a mocked service.
describe('TasksController', () => {
  let controller: TasksController;
  const service = {
    findAll: jest.fn().mockResolvedValue([{ id: 1, title: 'A', done: false }]),
    findOne: jest.fn().mockResolvedValue({ id: 1, title: 'A', done: false }),
    create: jest.fn().mockResolvedValue({ id: 2, title: 'B', done: false }),
    update: jest.fn().mockResolvedValue({ id: 1, title: 'B', done: true }),
    remove: jest.fn().mockResolvedValue({ deleted: true, id: 1 }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: service }],
    }).compile();
    controller = module.get<TasksController>(TasksController);
  });

  it('lists tasks', async () => {
    expect(await controller.findAll()).toHaveLength(1);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('creates a task via the service', async () => {
    const created = await controller.create({ title: 'B' });
    expect(created.id).toBe(2);
    expect(service.create).toHaveBeenCalledWith({ title: 'B' });
  });
});
