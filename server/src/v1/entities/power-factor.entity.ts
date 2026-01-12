import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Device } from './device.entity';

@Entity('power_factor_data')
export class PowerFactor {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'decimal', precision: 8, scale: 2 })
    powerFactor!: number;

    @ManyToOne(() => Device, (device) => device.powerFactorData, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'deviceId' })
    device!: Device;

    @Column()
    deviceId!: number;

    @Column({ type: 'datetime', default: null })
    timestamp!: Date;

    @CreateDateColumn()
    createdAt!: Date;
}
