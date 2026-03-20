import type { LinksFunction, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import {
  Links,
  LiveReload,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData
} from "@remix-run/react";

import { getCartCount } from "./utils/cart.server";
import { Layout } from "./components/Layout";
import globalStylesHref from "./styles/global.css?url";

export const meta: MetaFunction = () => {
  return [
    { title: "Simple Online Store - Remix" },
    {
      name: "description",
      content:
        "Simple online store built with Remix, including product listing, detail page, and shopping cart."
    }
  ];
};

export const links: LinksFunction = () => [{ rel: "stylesheet", href: globalStylesHref }];

export async function loader({ request }: LoaderFunctionArgs) {
  const cartCount = await getCartCount(request);
  return json({ cartCount });
}

export default function App() {
  const { cartCount } = useLoaderData<typeof loader>();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <Layout cartCount={cartCount}>
            <Outlet />
        </Layout>

        <ScrollRestoration />
        <Scripts />
        <LiveReload />
      </body>
    </html>
  );
}
