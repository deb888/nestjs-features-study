import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Entity: one row in the tasks table. TypeORM + sql.js = in-memory SQLite, no server.
@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ default: false })
  done: boolean;
}
