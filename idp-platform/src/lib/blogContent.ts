import { decodeCmsText, normalizeCmsHeadingText } from "@/lib/cmsText";

// Convert TipTap JSON schema to clean semantic HTML strings
export function renderTiptapJsonToHtml(jsonString: string): string {
  if (!jsonString) return "";

  if (!jsonString.trim().startsWith("{")) {
    return jsonString; // Fallback if raw HTML/plain-text is saved
  }

  try {
    const doc = JSON.parse(jsonString);
    if (!doc || doc.type !== "doc" || !Array.isArray(doc.content)) {
      return jsonString;
    }

    return renderNodes(doc.content);
  } catch (e) {
    return jsonString;
  }
}

function renderNodes(nodes: any[], inHeading = false): string {
  if (!Array.isArray(nodes)) return "";
  return nodes.map((node) => renderNode(node, inHeading)).join("");
}

function renderNode(node: any, inHeading = false): string {
  if (!node) return "";

  if (node.type === "text") {
    let text = escapeHtml(inHeading ? decodeCmsText(node.text || "") : node.text || "");
    if (Array.isArray(node.marks)) {
      for (const mark of node.marks) {
        if (mark.type === "bold") {
          text = `<strong>${text}</strong>`;
        } else if (mark.type === "italic") {
          text = `<em>${text}</em>`;
        } else if (mark.type === "link") {
          const href = mark.attrs?.href || "#";
          const target = mark.attrs?.target || "_blank";
          text = `<a href="${escapeHtml(href)}" target="${escapeHtml(target)}" rel="noopener noreferrer">${text}</a>`;
        }
      }
    }
    return text;
  }

  const isHeading = node.type === "heading";
  const children = isHeading && Array.isArray(node.content)
    ? node.content.map((child: any, index: number) => index === 0 && child.type === "text"
      ? { ...child, text: normalizeCmsHeadingText(child.text || "") }
      : child)
    : node.content;
  const childHtml = renderNodes(children, inHeading || isHeading);

  switch (node.type) {
    case "paragraph":
      return `<p>${childHtml || "&nbsp;"}</p>`;
    case "heading": {
      const level = node.attrs?.level || 1;
      return `<h${level}>${childHtml}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${childHtml}</ul>`;
    case "orderedList":
      return `<ol>${childHtml}</ol>`;
    case "listItem":
      return `<li>${childHtml}</li>`;
    case "blockquote":
      return `<blockquote>${childHtml}</blockquote>`;
    case "image": {
      const src = node.attrs?.src || "";
      const alt = node.attrs?.alt || "";
      const title = node.attrs?.title || "";
      return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" title="${escapeHtml(title)}" loading="lazy" class="my-6 max-w-full rounded-xl border border-border-custom shadow-md" />`;
    }
    case "horizontalRule":
      return "<hr />";
    case "hardBreak":
      return "<br />";
    default:
      return childHtml;
  }
}

function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
