import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { useLoaderData, useSearchParams } from "@remix-run/react";
import type { ChangeEvent } from "react";

import { ProductCard } from "../components/ProductCard";
import type { ProductsResponse } from "../types/product";
import { addProductToCart } from "../utils/cart.server";
import { getCategories, queryProducts, type SortOption } from "../utils/products.server";
import "../styles/home.css";

const PAGE_SIZE = 9;
const VALID_SORT: SortOption[] = ["default", "title", "price"];

interface LoaderData {
  productsData: ProductsResponse;
  categories: string[];
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get("_intent");

  if (intent !== "quick-add") {
    return json({ error: "Unsupported action." }, { status: 400 });
  }

  const productId = Number(formData.get("productId"));
  if (!Number.isInteger(productId) || productId <= 0) {
    return json({ error: "Invalid product id." }, { status: 400 });
  }

  const setCookie = await addProductToCart(request, productId, 1);
  const url = new URL(request.url);
  return redirect(`${url.pathname}${url.search}`, {
    headers: {
      "Set-Cookie": setCookie
    }
  });
}

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1"));
  const selectedCategories = url.searchParams.getAll("category");
  const rawSort = url.searchParams.get("sort") ?? "default";
  const sort = VALID_SORT.includes(rawSort as SortOption) ? (rawSort as SortOption) : "default";

  const [productsData, categories] = await Promise.all([
    queryProducts({
      categories: selectedCategories,
      sort,
      page,
      limit: PAGE_SIZE
    }),
    getCategories()
  ]);

  return json({ productsData, categories });
}

function getVisiblePageNumbers(currentPage: number, totalPages: number): number[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, 4, 5];
  }
  if (currentPage >= totalPages - 2) {
    return [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2];
}

export default function Home() {
  const { productsData, categories } = useLoaderData<LoaderData>();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const selectedCategories = searchParams.getAll("category");
  const sortBy = searchParams.get("sort") ?? "default";
  const totalPages = Math.max(1, Math.ceil(productsData.total / PAGE_SIZE));

  const handleCategoryChange = (category: string, checked: boolean) => {
    const params = new URLSearchParams(searchParams);
    const current = params.getAll("category");
    const next = checked ? [...current, category] : current.filter((item) => item !== category);

    params.delete("category");
    next.forEach((item) => params.append("category", item));
    params.set("page", "1");
    setSearchParams(params);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    const params = new URLSearchParams(searchParams);

    if (value === "default") {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }

    params.set("page", "1");
    setSearchParams(params);
  };

  const handlePageChange = (page: number) => {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    const params = new URLSearchParams(searchParams);
    params.set("page", String(nextPage));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pageNumbers = getVisiblePageNumbers(currentPage, totalPages);

  return (
    <div className="home-container">
      <div className="home-content">
        <div className="home-main">
          <div className="home-controls">
            <select className="sort-select" value={sortBy} onChange={handleSortChange}>
              <option value="default">Sort by</option>
              <option value="title">Name</option>
              <option value="price">Price</option>
            </select>

            <p className="product-count">
              Showing {productsData.total === 0 ? 0 : productsData.skip + 1}-
              {Math.min(productsData.skip + PAGE_SIZE, productsData.total)} of {productsData.total}
            </p>
          </div>

          <div className="product-grid">
            {productsData.products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                title={product.title}
                price={product.price}
                thumbnail={product.thumbnail}
              />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="pagination">
              <button
                type="button"
                className={`pagination-button ${currentPage === 1 ? "disabled" : ""}`}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Previous
              </button>

              {pageNumbers.map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={`pagination-button ${currentPage === pageNumber ? "active" : ""}`}
                  onClick={() => handlePageChange(pageNumber)}
                >
                  {pageNumber}
                </button>
              ))}

              <button
                type="button"
                className={`pagination-button ${currentPage === totalPages ? "disabled" : ""}`}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next
              </button>
            </div>
          ) : null}
        </div>

        <aside className="home-sidebar">
          <div className="sidebar-content">
            <h3 className="sidebar-title">Categories</h3>
            <div className="categories-list">
              {categories.slice(0, 10).map((category) => (
                <div key={category} className="category-item">
                  <input
                    type="checkbox"
                    id={category}
                    className="category-checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={(event) => handleCategoryChange(category, event.target.checked)}
                  />
                  <label htmlFor={category} className="category-label">
                    {category.replace(/-/g, " ")}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
