import { apiClient } from '@/services/apiClient';

import {
  type ApiProduct,
  mapApiProductToProduct,
  type Product,
} from '../types/product';

type DummyJsonProductsResponse = {
  products: ApiProduct[];
  total: number;
  skip: number;
  limit: number;
};

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const rawData = await apiClient.get<DummyJsonProductsResponse>(
    '/products?limit=0',
    { signal }
  );
  return rawData.products.map(mapApiProductToProduct);
}

export async function fetchProductById(
  id: string,
  signal?: AbortSignal
): Promise<Product> {
  const rawData = await apiClient.get<ApiProduct>(`/products/${id}`, { signal });
  return mapApiProductToProduct(rawData);
}
