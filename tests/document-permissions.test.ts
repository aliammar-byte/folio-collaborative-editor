import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canEditDocument } from "../lib/document-permissions.ts";

describe("document editing permissions", () => {
  it("allows the owner to edit", () => {
    assert.equal(canEditDocument("ali", "ali"), true);
  });

  it("keeps shared access read-only", () => {
    assert.equal(canEditDocument("ali", "maya"), false);
  });
});
