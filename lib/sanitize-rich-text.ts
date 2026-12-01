const allowedElements = new Set([
  "P", "H1", "H2", "BR", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "DIV", "SPAN",
]);

export function sanitizeRichText(value: string) {
  const document = new DOMParser().parseFromString(value, "text/html");

  for (const element of Array.from(document.body.querySelectorAll("*"))) {
    if (!allowedElements.has(element.tagName)) {
      element.replaceWith(...Array.from(element.childNodes));
      continue;
    }

    for (const attribute of Array.from(element.attributes)) {
      element.removeAttribute(attribute.name);
    }
  }

  return document.body.innerHTML;
}
