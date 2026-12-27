import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const file = process.env.TEST_SESSION_FILE;
const enabled = Boolean(url && key && file);
const request = async (path: string, body: unknown, authenticated = false) => {
  const minted = JSON.parse(readFileSync(file!, "utf8"));
  return fetch(`${url}/${path}`, { method: "POST", headers: {
    apikey: key!, "Content-Type": "application/json",
    Authorization: `Bearer ${authenticated ? minted.session.access_token : key}`,
  }, body: JSON.stringify(body) });
};

test("recovery and loyalty operations reject a different account identifier", { skip: !enabled }, async () => {
  const foreign = "00000000-0000-4000-8000-000000000008";
  for (const [name, body] of [
    ["generate_hashed_backup_code", { user_id_param: foreign }],
    ["verify_backup_code", { user_id_param: foreign, plain_code: "INVALID-CODE" }],
    ["get_loyalty_balance", { p_user_id: foreign }],
  ] as const) {
    const response = await request(`rest/v1/rpc/${name}`, body, true);
    assert.equal(response.status, 403, name);
  }
});
test("customers cannot change coupon usage with a public RPC", { skip: !enabled }, async () => {
  const response = await request("rest/v1/rpc/increment_coupon_usage", { p_coupon_id: "00000000-0000-4000-8000-000000000008" }, true);
  assert.equal(response.status, 403);
});
test("security advisor and account-status checks reject unsigned requests", { skip: !enabled }, async () => {
  const advisor = await request("functions/v1/security-advisor", { messages: [{ role: "user", content: "test" }] });
  assert.equal(advisor.status, 401);
  const check = await request("functions/v1/send-login-code", { step: "check", email: "security-check@example.invalid" });
  assert.equal(check.status, 401);
});
test("verified checkout rejects invalid delivery/payment and client-calculated financial fields", { skip: !enabled }, async () => {
  const invalid = await request("rest/v1/rpc/checkout_verified_cart", { p_delivery_type: "invalid", p_payment_method: "cash" }, true);
  assert.equal(invalid.ok, false);
  const tampered = await request("rest/v1/rpc/checkout_verified_cart", { p_delivery_type: "pickup", p_payment_method: "cash", total_amount: 0, discount_amount: 999999 }, true);
  assert.equal(tampered.ok, false);
});
test("newsletter and filter submissions reject impersonation and malformed content", { skip: !enabled }, async () => {
  const foreign = "00000000-0000-4000-8000-000000000008";
  const filter = await request("rest/v1/filter_events", { event_type: "apply", filter_key: "category", user_id: foreign, device_id: "test", page_path: "/products" }, true);
  assert.equal(filter.status, 403);
  // Administrators intentionally manage subscriptions; verify the anonymous shopper path.
  const newsletter = await request("rest/v1/newsletters", { email: "not-an-email", user_id: foreign });
  assert.equal(newsletter.status, 401);
});
test("public media cannot be enumerated anonymously and foreign custom uploads are rejected", { skip: !enabled }, async () => {
  const minted = JSON.parse(readFileSync(file!, "utf8"));
  for (const bucket of ["avatars", "product-images", "social-logos"]) {
    const listed = await request(`storage/v1/object/list/${bucket}`, { prefix: "", limit: 5 });
    assert.equal(listed.ok, true);
    assert.deepEqual(await listed.json(), []);
  }
  const uploaded = await fetch(`${url}/storage/v1/object/custom-files/00000000-0000-4000-8000-000000000008/${crypto.randomUUID()}.txt`, {
    method: "POST", headers: { apikey: key!, Authorization: `Bearer ${minted.session.access_token}`, "Content-Type": "text/plain" }, body: "security check",
  });
  assert.equal(uploaded.ok, false);
  const result = await uploaded.json();
  assert.equal(result.statusCode, "403");
});
test("checkout replaces forged accessory prices with canonical snapshots and empties cart atomically", { skip: !enabled || !process.env.TEST_CHECKOUT }, async () => {
  const minted = JSON.parse(readFileSync(file!, "utf8"));
  const headers = { apikey: key!, Authorization: `Bearer ${minted.session.access_token}`, "Content-Type": "application/json", Prefer: "return=representation" };
  const rest = async (path: string, method = "GET", body?: unknown) => {
    const response = await fetch(`${url}/rest/v1/${path}`, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json();
    assert.equal(response.ok, true, JSON.stringify(result));
    return result;
  };
  assert.deepEqual(await rest(`cart?select=id&user_id=eq.${minted.session.user.id}`), [], "Run only with an empty test cart");
  const ids = { product: crypto.randomUUID(), ornament: crypto.randomUUID(), cart: crypto.randomUUID(), order: null as string | null };
  writeFileSync("/tmp/selected-checkout-fixtures.json", JSON.stringify(ids));
  await rest("products", "POST", { id: ids.product, title: "Security checkout test", price: 100, stock_status: "in_stock", stock_quantity: 20, available_sizes: [] });
  await rest("product_ornaments", "POST", { id: ids.ornament, product_id: ids.product, name: "Test accessory", extra_price: 7, is_active: true });
  await rest("cart", "POST", { id: ids.cart, user_id: minted.session.user.id, product_id: ids.product, quantity: 2, custom_name: "ELİF", bracelet_cord_color: "red", selected_ornaments: [{ id: ids.ornament, name: "Forged name", extra_price: -999, quantity: 2 }] });
  const memberships = await rest(`premium_memberships?select=status,expires_at,premium_plans(discount_percent)&user_id=eq.${minted.session.user.id}&status=eq.active`);
  const premium = Math.min(100, Math.max(0, ...memberships.filter((m: any) => !m.expires_at || new Date(m.expires_at).getTime() > Date.now()).map((m: any) => Number(m.premium_plans?.discount_percent || 0))));
  const response = await request("rest/v1/rpc/checkout_verified_cart", { p_delivery_type: "pickup", p_payment_method: "cash", p_loyalty_points: 0 }, true);
  const order = await response.json();
  if (order.id) { ids.order = order.id; writeFileSync("/tmp/selected-checkout-fixtures.json", JSON.stringify(ids)); }
  assert.equal(response.ok, true, JSON.stringify(order));
  assert.equal(Number(order.subtotal_amount), 228);
  assert.equal(Number(order.discount_amount), 228 * premium / 100);
  assert.equal(Number(order.total_amount), 228 - 228 * premium / 100 + Number(order.shipping_fee));
  const items = await rest(`order_items?select=*&order_id=eq.${order.id}`);
  assert.equal(items.length, 1);
  assert.equal(Number(items[0].price), 114);
  assert.equal(items[0].selected_ornaments[0].extra_price, 7);
  assert.equal(items[0].selected_ornaments[0].name, "Test accessory");
  assert.equal(items[0].custom_name, "ELİF");
  assert.equal(items[0].bracelet_cord_color, "red");
  assert.deepEqual(await rest(`cart?select=id&id=eq.${ids.cart}`), []);
});