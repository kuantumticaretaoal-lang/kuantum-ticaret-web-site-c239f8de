import { test } from "node:test";
import assert from "node:assert/strict";
import { csvCell } from "../src/lib/csv";
test("untrusted formula prefixes remain literal exported values", () => {
  for (const payload of ["=1+1", "+SUM(1)", "-1+1", "@SUM(1)", "  =1", "\t=1"]) {
    assert.equal(csvCell(payload), `"'${payload}"`);
  }
});
test("commas, quotes and linebreaks stay inside the same CSV field", () => {
  assert.equal(csvCell('email,"name"\ntext'), '"email,""name""\ntext"');
  assert.equal(csvCell(null), '""');
});