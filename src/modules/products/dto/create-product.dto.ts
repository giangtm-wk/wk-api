import { ProductStatus } from '@wk/module/products/enum/product.enum';

export class CreateProductDto {
  name: string;
  description?: string;
  originPrice: number;
  price: number;
  discount?: number;
  stock?: number;
  stockBySize?: { [size: string]: number };
  stockByColor?: { [color: string]: number };
  imageUrls?: string[];
  categories?: string[];
  brand?: string;
  tags?: string[];
  weight?: string;
  colors?: string[];
  sizes?: string[];
  materials?: string[];
  additionalInfo?: Record<string, any>;
  status: ProductStatus;
}
