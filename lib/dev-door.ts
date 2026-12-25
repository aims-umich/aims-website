/**
 * DEVELOPMENT ONLY. Opens the interface of the member editor and of /activity without a
 * sign-in, because no developer can sign in as a member on their own machine: add
 * "?door=open" to the address, on http://localhost with `next dev`.
 *
 * It opens pages, never data or actions. The server actions do not know it exists, so
 * saving, uploading, reading the activity and restoring still refuse whoever is not signed
 * in. A production build runs with NODE_ENV "production", on every host, so it is shut there.
 *
 * To remove it, delete this file and its test, and the lines that no longer compile.
 */
export const DEV_DOOR = { door: "open" } as const;

export const isDevDoorOpen = (
  nodeEnv: string | undefined,
  host: string | null,
  door: string | string[] | undefined,
): boolean =>
  nodeEnv === "development" && /^localhost(:\d+)?$/.test(host ?? "") && door === DEV_DOOR.door;
