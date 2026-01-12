import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { DeviceEntry } from './device-entry.entity';
import { VoltagePair } from './voltage-pair.entity';
import { Current } from './current.entity';
import { VoltageNeutral } from './voltage-neutral.entity';
import { Power } from './power.entity';
import { Energy } from './energy.entity';
import { Water } from './water.entity';
import { PowerFactor } from './power-factor.entity';

@Entity('devices')
export class Device {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', length: 12, unique: true })
    mac!: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    currentVersion?: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    newVersion?: string;

    @Column({ type: 'datetime', default: () => "'2025-01-01 00:00:00'" })
    lastAggregatedAt!: Date;

    @OneToMany(() => DeviceEntry, (entry) => entry.device, { cascade: true })
    entries!: DeviceEntry[];

    @OneToMany(() => VoltagePair, (voltagePair) => voltagePair.device, { cascade: true })
    voltagePairData!: VoltagePair[];

    @OneToMany(() => Current, (current) => current.device, { cascade: true })
    currentData!: Current[];

    @OneToMany(() => VoltageNeutral, (voltageNeutral) => voltageNeutral.device, { cascade: true })
    voltageNeutralData!: VoltageNeutral[];

    @OneToMany(() => Power, (power) => power.device, { cascade: true })
    powerData!: Power[];

    @OneToMany(() => Energy, (energy) => energy.device, { cascade: true })
    energyData!: Energy[];

    @OneToMany(() => Water, (water) => water.device, { cascade: true })
    waterData!: Water[];

    @OneToMany(() => PowerFactor, (powerFactor) => powerFactor.device, { cascade: true })
    powerFactorData!: PowerFactor[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
