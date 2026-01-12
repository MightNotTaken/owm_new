import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Device } from './device.entity';

@Entity('energy_data')
export class Energy {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    totalEnergy!: number;

    @ManyToOne(() => Device, (device) => device.energyData, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'deviceId' })
    device!: Device;

    @Column()
    deviceId!: number;

    @Column({ type: 'datetime', default: null })
    timestamp!: Date;

    @CreateDateColumn()
    createdAt!: Date;
}
