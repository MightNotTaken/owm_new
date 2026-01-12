import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Device } from './device.entity';

@Entity('device_entries')
export class DeviceEntry {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'json' })
    current!: number[];

    @Column({ type: 'json' })
    voltage_pair!: number[];

    @Column({ type: 'json' })
    voltage_neutral!: number[];

    @Column({ type: 'json' })
    power!: number[];

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    energy!: number;

    @Column({ type: 'decimal', precision: 8, scale: 2 })
    power_factor!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    first_totalizer!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    live_flow!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    second_totalizer!: number;

    @ManyToOne(() => Device, (device) => device.entries, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'deviceId' })
    device!: Device;

    @Column()
    deviceId!: number;

    @CreateDateColumn()
    createdAt!: Date;
}
