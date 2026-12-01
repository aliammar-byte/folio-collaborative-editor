import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { escapeHtml, markdownToHtml } from "../lib/markdown.ts";

describe("file import conversion", () => {
  it("preserves supported Markdown structure", () => {
    const result = markdownToHtml("# Plan\n\nA **clear** goal.\n- Draft\n- Review");

    assert.match(result, /<h1>Plan<\/h1>/);
    assert.match(result, /<strong>clear<\/strong>/);
    assert.match(result, /<ul><li>Draft<\/li><li>Review<\/li><\/ul>/);
  });

  it("escapes imported markup before adding formatting", () => {
    assert.equal(escapeHtml('<script>alert("x")</script>'), "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
  });
});
