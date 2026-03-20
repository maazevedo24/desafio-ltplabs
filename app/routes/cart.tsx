import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Form, Link, useLoaderData } from "@remix-run/react";

import type { Product } from "../types/product";
import {
  changeProductQuantity,
  clearCart,
  getCartItems,
  removeProductFromCart
} from "../utils/cart.server";
import { getProductById } from "../utils/products.server";
import "../styles/cart.css";

interface CartLine {
  product: Product;
  quantity: number;
  subtotal: number;
}

function toCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function parseProductId(raw: FormDataEntryValue | null): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export async function loader({ request }: LoaderFunctionArgs) {
  const itemMap = await getCartItems(request);
  const ids = Object.keys(itemMap)
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0);

  const products = await Promise.all(
    ids.map(async (id) => {
      try {
        return await getProductById(id);
      } catch {
        return null;
      }
    })
  );

  const lines: CartLine[] = products
    .filter((product): product is Product => Boolean(product))
    .map((product) => {
      const quantity = itemMap[String(product.id)] ?? 0;
      const subtotal = product.price * quantity;
      return { product, quantity, subtotal };
    })
    .filter((line) => line.quantity > 0);

  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);
  const shipping = lines.length > 0 ? 20 : 0;
  const grandTotal = total + shipping;

  return json({
    lines,
    total,
    shipping,
    grandTotal
  });
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get("_intent");

  if (intent === "remove-item") {
    const id = parseProductId(formData.get("productId"));
    if (!id) {
      return json({ error: "Invalid product id." }, { status: 400 });
    }

    const setCookie = await removeProductFromCart(request, id);
    return redirect("/cart", {
      headers: { "Set-Cookie": setCookie }
    });
  }

  if (intent === "increase-item" || intent === "decrease-item") {
    const id = parseProductId(formData.get("productId"));
    if (!id) {
      return json({ error: "Invalid product id." }, { status: 400 });
    }

    const delta = intent === "increase-item" ? 1 : -1;
    const setCookie = await changeProductQuantity(request, id, delta);
    return redirect("/cart", {
      headers: { "Set-Cookie": setCookie }
    });
  }

  if (intent === "clear-cart") {
    const setCookie = await clearCart(request);
    return redirect("/cart", {
      headers: { "Set-Cookie": setCookie }
    });
  }

  return json({ error: "Unsupported action." }, { status: 400 });
}

export default function CartPage() {
  const { lines, total, shipping, grandTotal } = useLoaderData<typeof loader>();

  return (
    <div className="cart-container">
      {lines.length === 0 ? (
        <div className="empty-cart">
          <h1 className="empty-cart-title">Your cart is empty</h1>
          <p className="empty-cart-text">Add some products to get started!</p>
          <Link to="/" className="continue-shopping-button">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <h1 className="cart-title">Shopping Cart</h1>

          <div className="cart-grid">
            <div className="cart-items">
              {lines.map((line) => (
                <div key={line.product.id} className="cart-item">
                  <div className="cart-item-image">
                    <img src={line.product.thumbnail} alt={line.product.title} />
                  </div>

                  <div className="cart-item-details">
                    <div className="cart-item-info">
                      <h3 className="cart-item-title">{line.product.title}</h3>
                      <p className="cart-item-price">{toCurrency(line.product.price)}</p>
                    </div>

                    <div className="cart-item-actions">
                      <div className="quantity-controls">
                        <Form method="post" className="quantity-form">
                          <input type="hidden" name="_intent" value="decrease-item" />
                          <input type="hidden" name="productId" value={line.product.id} />
                          <button className="quantity-button" type="submit" aria-label="Decrease quantity">
                            -
                          </button>
                        </Form>

                        <span className="quantity-display">{line.quantity}</span>

                        <Form method="post" className="quantity-form">
                          <input type="hidden" name="_intent" value="increase-item" />
                          <input type="hidden" name="productId" value={line.product.id} />
                          <button className="quantity-button" type="submit" aria-label="Increase quantity">
                            +
                          </button>
                        </Form>
                      </div>

                      <Form method="post" className="remove-form">
                        <input type="hidden" name="_intent" value="remove-item" />
                        <input type="hidden" name="productId" value={line.product.id} />
                        <button className="remove-button" type="submit" aria-label="Remove item">
                          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="trash-icon">
                            <path
                              d="M4 7H20M9 7V5C9 4.4 9.4 4 10 4H14C14.6 4 15 4.4 15 5V7M7 7L8 19C8.1 19.8 8.8 20.4 9.6 20.4H14.4C15.2 20.4 15.9 19.8 16 19L17 7"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </Form>
                    </div>
                  </div>

                  <div className="cart-item-total">
                    <p>{toCurrency(line.subtotal)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h2 className="summary-title">Cart Summary</h2>

              <div className="summary-rows">
                <div className="summary-row">
                  <span className="summary-label">Subtotal</span>
                  <span>{toCurrency(total)}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Shipping</span>
                  <span>{toCurrency(shipping)}</span>
                </div>
                <div className="summary-row total">
                  <span>Total</span>
                  <span>{toCurrency(grandTotal)}</span>
                </div>
              </div>

              <button type="button" className="checkout-button">
                Check out
              </button>

              <div className="paypal-text">Or pay with PayPal</div>

              <div className="promo-section">
                <label htmlFor="promo" className="promo-label">
                  Promo code
                </label>
                <div className="promo-input-group">
                  <input id="promo" type="text" placeholder="Enter code" className="promo-input" />
                  <button type="button" className="promo-button">
                    Apply
                  </button>
                </div>
              </div>

              <Form method="post">
                <input type="hidden" name="_intent" value="clear-cart" />
                <button className="clear-button" type="submit">
                  Clear cart
                </button>
              </Form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
