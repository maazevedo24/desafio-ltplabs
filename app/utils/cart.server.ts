import { createCookieSessionStorage } from "@remix-run/node";

interface CartItems {
  [productId: string]: number;
}

const cartSessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__ltp_cart",
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secrets: [process.env.SESSION_SECRET ?? "local-development-secret"],
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30
  }
});

async function getSession(request: Request) {
  return cartSessionStorage.getSession(request.headers.get("Cookie"));
}

function readItems(session: Awaited<ReturnType<typeof getSession>>): CartItems {
  return session.get("cartItems") ?? {};
}

function writeItems(session: Awaited<ReturnType<typeof getSession>>, items: CartItems) {
  session.set("cartItems", items);
}

export async function getCartItems(request: Request): Promise<CartItems> {
  const session = await getSession(request);
  return readItems(session);
}

export async function getCartCount(request: Request): Promise<number> {
  const items = await getCartItems(request);
  return Object.values(items).reduce((total, quantity) => total + quantity, 0);
}

export async function addProductToCart(
  request: Request,
  productId: number,
  quantity = 1
): Promise<string> {
  const session = await getSession(request);
  const items = readItems(session);
  const key = String(productId);
  const safeQuantity = Math.max(1, quantity);

  items[key] = (items[key] ?? 0) + safeQuantity;
  writeItems(session, items);

  return cartSessionStorage.commitSession(session);
}

export async function setProductQuantity(
  request: Request,
  productId: number,
  quantity: number
): Promise<string> {
  const session = await getSession(request);
  const items = readItems(session);
  const key = String(productId);

  if (quantity <= 0) {
    delete items[key];
  } else {
    items[key] = Math.max(1, Math.round(quantity));
  }

  writeItems(session, items);
  return cartSessionStorage.commitSession(session);
}

export async function changeProductQuantity(
  request: Request,
  productId: number,
  delta: number
): Promise<string> {
  const session = await getSession(request);
  const items = readItems(session);
  const key = String(productId);
  const current = items[key] ?? 0;
  const next = current + delta;

  if (next <= 0) {
    delete items[key];
  } else {
    items[key] = next;
  }

  writeItems(session, items);
  return cartSessionStorage.commitSession(session);
}

export async function removeProductFromCart(request: Request, productId: number): Promise<string> {
  return setProductQuantity(request, productId, 0);
}

export async function clearCart(request: Request): Promise<string> {
  const session = await getSession(request);
  writeItems(session, {});
  return cartSessionStorage.commitSession(session);
}
