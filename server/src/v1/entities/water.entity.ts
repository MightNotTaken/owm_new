import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Device } from './device.entity';

@Entity('water_data')
export class Water {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    firstTotalizer!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    liveFlow!: number;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    secondTotalizer!: number;

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    totalFlow?: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    averageFlow?: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    maxFlow?: number;

    @ManyToOne(() => Device, (device) => device.waterData, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'deviceId' })
    device!: Device;

    @Column()
    deviceId!: number;

    @Column({ type: 'datetime', default: null })
    timestamp!: Date;

    @CreateDateColumn()
    createdAt!: Date;
}
