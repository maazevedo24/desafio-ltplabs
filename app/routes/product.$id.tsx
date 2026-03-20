import { useState } from "react";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Form, useLoaderData } from "@remix-run/react";

import { addProductToCart } from "../utils/cart.server";
import { getProductById } from "../utils/products.server";
import "../styles/product-detail.css";

function requireProductId(rawId: string | undefined) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Response("Invalid product identifier.", { status: 400 });
  }
  return id;
}

export async function loader({ params, request }: LoaderFunctionArgs) {
  const id = requireProductId(params.id);
  const product = await getProductById(id);
  const addedToCart = new URL(request.url).searchParams.get("added") === "1";
  return json({ product, addedToCart });
}

export async function action({ params, request }: ActionFunctionArgs) {
  const id = requireProductId(params.id);
  const formData = await request.formData();
  const intent = formData.get("_intent");

  if (intent !== "add-to-cart") {
    return json({ error: "Unsupported action." }, { status: 400 });
  }

  const setCookie = await addProductToCart(request, id, 1);
  return redirect(`/product/${id}?added=1`, {
    headers: {
      "Set-Cookie": setCookie
    }
  });
}

export default function ProductDetail() {
  const { product, addedToCart } = useLoaderData<typeof loader>();
  const [selectedImage, setSelectedImage] = useState(0);

  return (
    <div className="product-detail-container">
      <div className="product-detail-grid">
        <div className="product-images">
          <div className="main-image">
            <img src={product.images[selectedImage] || product.thumbnail} alt={product.title} />
          </div>

          {product.images.length > 1 ? (
            <div className="thumbnail-grid">
              {product.images.slice(0, 4).map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  className={`thumbnail-button ${selectedImage === index ? "active" : ""}`}
                >
                  <img src={image} alt={`${product.title} ${index + 1}`} />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="product-info">
          <h1 className="product-title">{product.title}</h1>
          <p className="product-price">${product.price.toFixed(2)}</p>

          {addedToCart ? <p className="add-cart-message">Product added to cart</p> : null}

          <Form method="post">
            <input type="hidden" name="_intent" value="add-to-cart" />
            <button type="submit" className="add-to-cart-button">
              Add to Cart
            </button>
          </Form>

          <div className="product-details-section">
            <h2 className="details-title">Product Details</h2>
            <p className="product-description">{product.description}</p>

            <div className="details-list">
              <div className="detail-row">
                <span className="detail-label">Brand</span>
                <span className="detail-value">{product.brand || "N/A"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Category</span>
                <span className="detail-value">{product.category.replace(/-/g, " ")}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Stock</span>
                <span className="detail-value">{product.stock} units</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Rating</span>
                <span className="detail-value">{product.rating} / 5</span>
              </div>
              {product.discountPercentage > 0 ? (
                <div className="detail-row">
                  <span className="detail-label">Discount</span>
                  <span className="detail-value discount">{product.discountPercentage.toFixed(1)}% off</span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
