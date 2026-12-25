import assert from "node:assert/strict";
import { test } from "node:test";
import { isDevDoorOpen } from "./dev-door.ts";

test("the door opens in development, on localhost, when asked", () => {
  assert.equal(isDevDoorOpen("development", "localhost:3000", "open"), true);
  assert.equal(isDevDoorOpen("development", "localhost", "open"), true);
});

test("it is shut in production, whatever else is true", () => {
  for (const nodeEnv of ["production", "test", "", undefined])
    assert.equal(isDevDoorOpen(nodeEnv, "localhost:3000", "open"), false);
});

test("it is shut on every other host", () => {
  for (const host of [
    null,
    "",
    "aims-umich.com",
    "localhost.evil.example",
    "evil.example#localhost",
    "localhost:3000.evil.example",
    "127.0.0.1:3000",
    "192.168.1.4:3000",
  ])
    assert.equal(isDevDoorOpen("development", host, "open"), false);
});

test("it is shut unless it is asked for by its exact word", () => {
  for (const door of [undefined, "", "1", "true", "OPEN", ["open"], ["open", "open"]])
    assert.equal(isDevDoorOpen("development", "localhost:3000", door), false);
});
