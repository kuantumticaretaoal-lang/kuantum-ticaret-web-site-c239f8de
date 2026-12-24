import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Opt-in: a temporary test account is minted outside the suite; no credentials enter source control.
const sessionPath = process.env.TEST_SESSION_FILE;
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const enabled = Boolean(sessionPath && url && key);

test("verified account imports its guest selection exactly once and cannot impersonate another owner", { skip: !enabled }, async () => {
  if (!sessionPath || !url || !key) return;
  const minted = JSON.parse(readFileSync(sessionPath, "utf8"));
  const userId: string = minted.session.user.id;
  const token: string = minted.session.access_token;
  const request = (path: string, options?: RequestInit, guest = false) => fetch(`${url}/rest/v1/${path}`, {
    ...options, headers: { apikey: key, "Content-Type": "application/json", ...(guest ? { "x-session-id": "forged-session" } : { Authorization: `Bearer ${token}` }) },
  });
  const productResponse = await request("products?select=id,stock_status,stock_quantity,is_name_customizable,allows_custom_photo,available_sizes");
  assert.equal(productResponse.ok, true);
  const products = await productResponse.json();
  const product = products.find((p: any) => p.stock_status !== "out_of_stock" && p.stock_quantity > 0 && !p.is_name_customizable && !p.allows_custom_photo && !p.available_sizes?.length);
  assert.ok(product, "A public in-stock product is required for this integration test");
  const item = { id: crypto.randomUUID(), product_id: product.id, quantity: 1, custom_name: "ELİF", selected_size: null, custom_photo_url: null, selected_ornaments: [], bracelet_cord_color: "red" };
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await request("rpc/import_guest_cart", { method: "POST", body: JSON.stringify({ p_items: [item] }) });
      assert.equal(response.ok, true, `Import status ${response.status}`);
    }
    const read = await request(`cart?select=id,user_id,quantity,custom_name,bracelet_cord_color&id=eq.${item.id}`);
    const rows = await read.json();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].user_id, userId);
    assert.equal(rows[0].quantity, 1);
    assert.equal(rows[0].custom_name, "ELİF");
    assert.equal(rows[0].bracelet_cord_color, "red");
    const foreignId = crypto.randomUUID();
    const forged = await request("cart", { method: "POST", body: JSON.stringify({ ...item, id: foreignId, user_id: "00000000-0000-4000-8000-000000000008", session_id: null }) });
    assert.equal(forged.status, 403);
    const transfer = await request(`cart?id=eq.${item.id}`, { method: "PATCH", body: JSON.stringify({ user_id: "00000000-0000-4000-8000-000000000008" }) });
    assert.equal(transfer.status, 403);
    for (const method of ["GET", "DELETE", "PATCH", "POST"]) {
      const result = await request(`cart?id=eq.${item.id}`, { method, ...(method === "PATCH" ? { body: JSON.stringify({ quantity: 2 }) } : method === "POST" ? { body: JSON.stringify({ ...item, user_id: null, session_id: "forged-session" }) } : {}) }, true);
      assert.equal(result.ok, false, `Forged guest ${method} must be denied`);
    }
  } finally {
    const cleanup = await request(`cart?id=eq.${item.id}`, { method: "DELETE" });
    assert.equal(cleanup.ok, true);
  }
});