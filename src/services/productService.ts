import * as productRepo from "../db/productRepository";
import { Product, RetailerName } from "../types/product";

export const productService = {
  getActiveProducts(): Promise<Product[]> {
    return productRepo.getAllActiveProducts();
  },

  getProductById(id: string): Promise<Product | null> {
    return productRepo.getProductById(id);
  },

  createProduct(product: Product): Promise<Product> {
    return productRepo.createProduct(product);
  },

  deactivateProduct(id: string, retailer: RetailerName): Promise<void> {
    return productRepo.deactivateProduct(id, retailer);
  },
};
