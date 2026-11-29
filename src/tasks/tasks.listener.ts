import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Task } from './task.entity';

// EventEmitter: reacts to domain events without the service knowing about it.
@Injectable()
export class TasksListener {
  private readonly logger = new Logger(TasksListener.name);

  @OnEvent('task.created')
  onTaskCreated(task: Task) {
    this.logger.log(`Event received: task.created — #${task.id} "${task.title}"`);
  }
}
