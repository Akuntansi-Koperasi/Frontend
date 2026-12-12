import {
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { createServerFn } from "@tanstack/react-start";
import { Toaster } from "sonner";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";
import type { QueryClient } from "@tanstack/react-query";
import { idShared } from "@/locales";
import { env } from "@/env";

interface MyRouterContext {
  queryClient: QueryClient;
}

const getPublicRuntimeConfig = createServerFn({ method: "GET" }).handler(
  () => ({
    googleClientId: env.GOOGLE_CLIENT_ID,
  }),
);

export const Route = createRootRouteWithContext<MyRouterContext>()({
  loader: () => getPublicRuntimeConfig(),
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: idShared.brandTitle,
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "icon",
        href: "/Logo.ico",
      },
    ],
  }),
  notFoundComponent: () => {
    // Komponen 404 Page Not Found
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
        <h1 className="text-4xl font-bold">{idShared.notFound.code}</h1>
        <p className="text-muted-foreground">{idShared.notFound.description}</p>
        <Link to="/dashboard" className="text-blue-600 hover:underline">
          {idShared.notFound.backLink}
        </Link>
      </div>
    );
  },
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const loaderData = Route.useLoaderData();
  const googleClientId = loaderData.googleClientId;

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {/* Tempat masuk utama aplikasi */}
        <GoogleOAuthProvider clientId={googleClientId}>
          {children}
        </GoogleOAuthProvider>
        <Toaster position="top-right" richColors closeButton theme="light" />

        {/* Devtools akan dihilangkan otomatis di production */}
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
