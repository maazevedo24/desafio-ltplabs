import type { Product, ProductsResponse } from "../types/product";

const API_BASE_URL = "https://dummyjson.com";
const API_MAX_LIMIT = 200;

export type SortOption = "default" | "title" | "price";

interface CategoryObject {
  slug: string;
  name?: string;
  url?: string;
}

function normalizeCategory(item: string | CategoryObject): string {
  if (typeof item === "string") {
    return item;
  }

  return item.slug ?? item.name ?? "";
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    throw new Response("Failed to fetch API resource.", {
      status: response.status
    });
  }

  return (await response.json()) as T;
}

export async function getCategories(): Promise<string[]> {
  const data = await fetchJson<Array<string | CategoryObject>>("/products/categories");
  const normalized = data.map(normalizeCategory);
  const unique = new Set(normalized.filter(Boolean));
  return Array.from(unique.values()).sort((a, b) => a.localeCompare(b));
}

export async function getProductById(id: number): Promise<Product> {
  return fetchJson<Product>(`/products/${id}`);
}

async function getAllProducts(): Promise<Product[]> {
  const data = await fetchJson<ProductsResponse>(`/products?limit=${API_MAX_LIMIT}`);
  return data.products;
}

interface QueryProductsParams {
  categories: string[];
  sort: SortOption;
  page: number;
  limit: number;
}

export async function queryProducts({
  categories,
  sort,
  page,
  limit
}: QueryProductsParams): Promise<ProductsResponse> {
  const allProducts = await getAllProducts();
  const byCategory =
    categories.length > 0
      ? allProducts.filter((product) => categories.includes(product.category))
      : allProducts;
  const sorted = sortProducts(byCategory, sort);
  const currentPage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);
  const skip = (currentPage - 1) * safeLimit;
  const products = sorted.slice(skip, skip + safeLimit);

  return {
    products,
    total: sorted.length,
    skip,
    limit: safeLimit
  };
}

function sortProducts(products: Product[], sort: SortOption): Product[] {
  const sorted = [...products];

  switch (sort) {
    case "price":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "title":
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "default":
    default:
      break;
  }

  return sorted;
}
