import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Device } from './device.entity';

@Entity('current_data')
export class Current {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'decimal', precision: 8, scale: 2 })
    phase1!: number;

    @Column({ type: 'decimal', precision: 8, scale: 2 })
    phase2!: number;

    @Column({ type: 'decimal', precision: 8, scale: 2 })
    phase3!: number;

    @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
    average?: number;

    @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
    max?: number;

    @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
    min?: number;

    @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
    total?: number;

    @ManyToOne(() => Device, (device) => device.currentData, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'deviceId' })
    device!: Device;

    @Column()
    deviceId!: number;

    @Column({ type: 'datetime', default: null })
    timestamp!: Date;

    @CreateDateColumn()
    createdAt!: Date;
}
