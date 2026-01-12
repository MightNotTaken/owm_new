import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { FirmwareType } from './firmware-type.entity';

@Entity('firmwares')
export class Firmware {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', length: 20 })
    version!: string;

    @Column({ type: 'varchar', length: 255 })
    fileName!: string;

    @Column({ type: 'varchar', length: 500 })
    filePath!: string;

    @Column({ type: 'bigint' })
    fileSize!: number;

    @Column({ type: 'varchar', length: 100 })
    mimeType!: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({ type: 'boolean', default: true })
    isActive: boolean = true;

    @ManyToOne(() => FirmwareType, (firmwareType) => firmwareType.firmwares, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'firmwareTypeId' })
    firmwareType!: FirmwareType;

    @Column()
    firmwareTypeId!: number;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
