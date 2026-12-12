import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    SERVER_URL: z.string().url(),
    GOOGLE_CLIENT_ID: z.string().min(1),
  },

  clientPrefix: "VITE_",

  client: {
    VITE_APP_TITLE: z.string().min(1),
    VITE_ENV: z.enum(["development", "production"]),
  },

  runtimeEnv: {
    SERVER_URL:
      typeof process !== "undefined"
        ? process.env.SERVER_URL
        : import.meta.env.SERVER_URL,
    GOOGLE_CLIENT_ID:
      typeof process !== "undefined"
        ? process.env.GOOGLE_CLIENT_ID
        : import.meta.env.GOOGLE_CLIENT_ID,
    VITE_APP_TITLE:
      (typeof process !== "undefined"
        ? process.env.VITE_APP_TITLE
        : undefined) ?? import.meta.env.VITE_APP_TITLE,
    VITE_ENV:
      (typeof process !== "undefined" ? process.env.VITE_ENV : undefined) ??
      import.meta.env.VITE_ENV,
  },

  emptyStringAsUndefined: true,
});
