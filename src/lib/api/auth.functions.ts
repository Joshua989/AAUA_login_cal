import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";

const SESSION_COOKIE = "auth_session";

export const signUp = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().email(), password: z.string().min(6) }))
  .handler(async ({ data }) => {
    const { createUser } = await import("../auth.server");
    const user = createUser(data.email, data.password);
    setCookie(SESSION_COOKIE, user.id, { httpOnly: true, path: "/", sameSite: "lax" });
    return { email: user.email };
  });

export const signIn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().email(), password: z.string().min(6) }))
  .handler(async ({ data }) => {
    const { verifyUser } = await import("../auth.server");
    const user = verifyUser(data.email, data.password);
    setCookie(SESSION_COOKIE, user.id, { httpOnly: true, path: "/", sameSite: "lax" });
    return { email: user.email };
  });

export const getSession = createServerFn({ method: "GET" }).handler(async () => {
  const { getUserById } = await import("../auth.server");
  const userId = getCookie(SESSION_COOKIE);
  if (!userId) return null;
  const user = getUserById(userId);
  return user ? { email: user.email } : null;
});

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(SESSION_COOKIE, { path: "/" });
});
