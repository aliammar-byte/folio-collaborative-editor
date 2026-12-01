export type DocxImportResult = {
  html: string;
  warnings: string[];
};

export async function convertDocxToHtml(arrayBuffer: ArrayBuffer): Promise<DocxImportResult> {
  const mammoth = await import("mammoth");
  const input = typeof window === "undefined"
    ? { buffer: Buffer.from(arrayBuffer) }
    : { arrayBuffer };
  const result = await mammoth.convertToHtml(
    input,
    {
      externalFileAccess: false,
      styleMap: [
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Subtitle'] => h2:fresh",
      ],
    },
  );

  return {
    html: result.value,
    warnings: result.messages.map((message) => message.message),
  };
}
