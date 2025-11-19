import { ProductStatus } from '@wk/module/products/enum/product.enum';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'integer' })
  originPrice: number;

  @Column({ type: 'integer', nullable: true })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discount: number;

  @Column({ type: 'integer', nullable: true })
  stock: number;

  @Column({ type: 'json', nullable: true })
  stockBySize: { [size: string]: number };

  @Column({ type: 'json', nullable: true })
  stockByColor: { [color: string]: number };

  @Column({ type: 'text', nullable: true })
  imageUrls: string[];

  @Column({ type: 'text', nullable: true })
  categories: string[];

  @Column({ type: 'text', nullable: true })
  brand: string;

  @Column({ type: 'text', nullable: true })
  tags: string[];

  @Column({ type: 'text', nullable: true })
  weight: string;

  @Column({ type: 'text', nullable: true })
  colors: string[];

  @Column({ type: 'text', nullable: true })
  sizes: string[];

  @Column({ type: 'text', nullable: true })
  materials: string[];

  @Column({ type: 'text', nullable: true })
  origin: string;

  @Column({ type: 'json', nullable: true })
  additionalInfo: { [key: string]: any };

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.AVAILABLE,
  })
  status: ProductStatus;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
