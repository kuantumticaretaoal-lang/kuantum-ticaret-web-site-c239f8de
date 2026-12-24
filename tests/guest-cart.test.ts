import { test } from "node:test";
import assert from "node:assert/strict";
import { isGuestCartItem, sameConfiguration, type GuestCartItem } from "../src/lib/guest-cart";
const item: GuestCartItem = {
  id: "00000000-0000-4000-8000-000000000001", product_id: "00000000-0000-4000-8000-000000000002", quantity: 1,
  custom_name: "ELİF", selected_size: "M", custom_photo_url: null, selected_ornaments: [], bracelet_cord_color: "red",
};
test("guest selection retains complete customization", () => {
  assert.equal(isGuestCartItem(item), true);
  assert.equal(sameConfiguration(item, { ...item, custom_name: "ECE" }), false);
  assert.equal(sameConfiguration(item, { ...item, bracelet_cord_color: "blue" }), false);
  assert.equal(sameConfiguration(item, { ...item, selected_size: "L" }), false);
});
test("untrusted persisted quantities and identifiers are rejected", () => {
  for (const quantity of [-1, 0, 0.5, 1000, "2"]) assert.equal(isGuestCartItem({ ...item, quantity }), false);
  assert.equal(isGuestCartItem({ ...item, product_id: "session_attacker" }), false);
  assert.equal(isGuestCartItem({ ...item, selected_ornaments: {} }), false);
});