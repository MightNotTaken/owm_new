import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'telemetry_rectangles' })
export class TelemetryRectangle {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'int' })
  deviceId!: number;

  @Column({ type: 'datetime' })
  start!: Date;

  @Column({ type: 'datetime' })
  end!: Date;

  @Column({ length: 64, nullable: true })
  className?: string;

  @Column({ length: 32, nullable: true })
  color?: string;

  @Column({ length: 128, nullable: true })
  label?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

