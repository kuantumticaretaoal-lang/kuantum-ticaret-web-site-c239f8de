import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { ensureBrowserStorage } from "../src/lib/storage-bootstrap";
import { isAssetLoadError } from "../src/lib/page-recovery";

describe("startup reliability", () => {
  test("blocked storage uses isolated memory without crashing auth initialization", () => {
    const target = {};
    Object.defineProperty(target, "localStorage", { configurable: true, get() { throw new Error("blocked"); } });
    ensureBrowserStorage(target as Window);
    const storage = (target as Window).localStorage;
    storage.setItem("cart", "preserved");
    assert.equal(storage.getItem("cart"), "preserved");
    const second = {};
    ensureBrowserStorage(second as Window);
    assert.equal((second as Window).localStorage.getItem("cart"), null);
  });
  test("existing storage is retained, not erased", () => {
    const storage = { getItem: () => "session" };
    const target = { localStorage: storage };
    ensureBrowserStorage(target as unknown as Window);
    assert.equal(target.localStorage, storage);
  });
  test("only stale asset failures trigger recovery", () => {
    assert.equal(isAssetLoadError(new Error("Failed to fetch dynamically imported module")), true);
    assert.equal(isAssetLoadError(new Error("Invalid password")), false);
  });
});