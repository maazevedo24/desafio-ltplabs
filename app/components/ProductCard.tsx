import { Form, Link } from "@remix-run/react";

import "../styles/product-card.css";

interface ProductCardProps {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
}

export function ProductCard({ id, title, price, thumbnail }: ProductCardProps) {
  return (
    <article className="product-card">
      <Form method="post" className="quick-add-form">
        <input type="hidden" name="_intent" value="quick-add" />
        <input type="hidden" name="productId" value={id} />
        <button type="submit" className="quick-add-button" aria-label={`Add ${title} to cart`}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5V19M5 12H19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </Form>

      <Link to={`/product/${id}`} className="product-card-link">
        <div className="product-card-image">
          <img src={thumbnail} alt={title} loading="lazy" />
        </div>
        <h3 className="product-card-title">{title}</h3>
        <p className="product-card-price">${price.toFixed(2)}</p>
      </Link>
    </article>
  );
}
