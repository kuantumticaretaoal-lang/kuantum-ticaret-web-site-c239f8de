import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const enabled = Boolean(process.env.TEST_SUPPORT && url && key);
test("guest conversation requires its private credential and forged device headers cannot read or write", { skip: !enabled }, async () => {
  if (!url || !key) return;
  const request = (path: string, options?: RequestInit) => fetch(`${url}/rest/v1/${path}`, {
    ...options, headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", "x-device-id": "forged-device" },
  });
  const opened = await request("rpc/open_support_thread", { method: "POST", body: JSON.stringify({ p_device_id: crypto.randomUUID() }) });
  assert.equal(opened.ok, true);
  const thread = await opened.json();
  // Record only the created row identifier so the privileged cleanup can target this test alone.
  writeFileSync("/tmp/support-test-thread-id", thread.id);
  assert.match(thread.guest_token, /^[0-9a-f]{64}$/);
  for (const token of [null, "0".repeat(64), thread.guest_token]) {
    const allowed = await request("rpc/can_access_support_thread", { method: "POST", body: JSON.stringify({ p_thread_id: thread.id, p_guest_token: token }) });
    assert.equal(await allowed.json(), token === thread.guest_token);
    const messages = await request("rpc/read_support_messages", { method: "POST", body: JSON.stringify({ p_thread_id: thread.id, p_guest_token: token }) });
    assert.equal(messages.ok, token === thread.guest_token);
  }
  const directRead = await request(`live_support_messages?thread_id=eq.${thread.id}`);
  assert.equal(directRead.ok, false);
  const directWrite = await request("live_support_messages", { method: "POST", body: JSON.stringify({ thread_id: thread.id, role: "assistant", content: "forged" }) });
  assert.equal(directWrite.ok, false);
  const invalidChat = await fetch(`${url}/functions/v1/ai-support-chat`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ message: "Merhaba", threadId: thread.id, guestToken: "0".repeat(64) }) });
  assert.equal(invalidChat.status, 403);
});