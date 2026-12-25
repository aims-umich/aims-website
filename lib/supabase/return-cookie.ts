/** Carries the page to return to from login() to app/auth/callback, and is sent nowhere else. */
export const RETURN_COOKIE = { name: "aims-return-to", path: "/auth/callback" } as const;
