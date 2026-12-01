import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { exportFilename, richTextToMarkdown, richTextToPlainText } from "../lib/export-document.ts";

describe("document export", () => {
  const richText = "<h1>Launch plan</h1><p>A <strong>clear</strong> goal &amp; <u>timeline</u>.</p><ul><li>Draft</li><li><em>Review</em></li></ul>";

  it("preserves rich-text structure in Markdown", () => {
    assert.equal(richTextToMarkdown(richText), "# Launch plan\n\nA **clear** goal & <u>timeline</u>.\n\n- Draft\n- *Review*\n");
  });

  it("creates readable plain text", () => {
    assert.equal(richTextToPlainText(richText), "Launch plan\nA clear goal & timeline.\n• Draft\n• Review\n");
  });

  it("creates a filesystem-safe filename", () => {
    assert.equal(exportFilename('  Q4: Launch / Plan?  ', "md"), "Q4- Launch - Plan-.md");
  });
});
