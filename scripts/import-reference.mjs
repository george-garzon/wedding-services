// Converts the captured template into editable React components with local assets.
import fs from "node:fs";
import path from "node:path";
import { load } from "cheerio";

const sourceRoot = "targets/alyra/source";
const localName = (url) => path.posix.basename(new URL(url).pathname).replace(/[^a-zA-Z0-9._-]/g, "");
const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const attributes = { class: "className", for: "htmlFor", srcset: "srcSet", maxlength: "maxLength", tabindex: "tabIndex", autoplay: "autoPlay", playsinline: "playsInline", allowfullscreen: "allowFullScreen", referrerpolicy: "referrerPolicy", readonly: "readOnly", colspan: "colSpan", rowspan: "rowSpan" };
const booleans = new Set(["autoplay", "playsinline", "allowfullscreen", "loop", "muted", "required", "disabled", "readonly"]);

function localize(value) {
  return value.replace(/https:\/\/cdn\.prod\.website-files\.com\/[^\s,"']+/g, (url) => {
    const name = localName(url);
    return fs.existsSync(`public/assets/media/${name}`) ? `/assets/media/${name}` : url;
  });
}

function jsx(node, depth = 0) {
  if (node.type === "text") return node.data ? `{${JSON.stringify(node.data)}}` : "";
  if (node.type !== "tag") return "";
  const indent = "  ".repeat(depth);
  const tag = node.name;
  if (["script", "style", "noscript"].includes(tag)) return "";
  if (node.attribs.id === "Navbar") return `${indent}<Navigation />`;
  if (node.attribs.class === "rsvp-form-block w-form") return `${indent}<RsvpForm />`;

  const attrs = Object.entries(node.attribs).flatMap(([key, val]) => {
    if (["data-wf-ignore", "data-turnstile-sitekey", "data-wf-page-id", "data-wf-element-id", "data-poster-url", "data-video-urls"].includes(key)) return [];
    if (key === "style") {
      const style = {};
      for (const rule of val.split(";")) {
        const colon = rule.indexOf(":");
        if (colon === -1) continue;
        style[rule.slice(0, colon).trim().replace(/-([a-z])/g, (_, l) => l.toUpperCase())] = localize(rule.slice(colon + 1).trim());
      }
      return [`style={${JSON.stringify(style)}}`];
    }
    if (key === "href" && val === "#LinkHotel") val = "#travel";
    if (key === "src" || key === "srcset" || key === "poster") val = localize(val);
    if (key === "alt" && !val && /day-image|event-image/.test(node.attribs.class || "")) val = "Wedding flowers and ceremony details";
    if (booleans.has(key)) return [attributes[key] || key];
    return [`${attributes[key] || key}=${JSON.stringify(val)}`];
  });
  if (tag === "iframe") attrs.push('title="Wedding venue in Ubud, Bali"');
  if (tag === "video") attrs.push('aria-label="A bride and groom on their wedding day"');
  if (node.attribs.class === "travel-section") attrs.push('id="travel"');
  const opening = `${indent}<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
  if (voidTags.has(tag)) return `${opening} />`;
  const children = node.children.map((child) => jsx(child, depth + 1)).filter(Boolean);
  if (!children.length) return `${opening} />`;
  if (node.children.every((child) => child.type === "text")) return `${opening}>${children.join("")}</${tag}>`;
  return `${opening}>\n${children.join("\n")}\n${indent}</${tag}>`;
}

const $ = load(fs.readFileSync(`${sourceRoot}/index.html`, "utf8"));
const names = ["Hero", "Story", "WeddingDay", "Events", "Rsvp", "Travel", "Venue", "WeddingParty", "Registry", "GalleryFooter"];
const sections = $("body").children().filter((_, el) => el.type === "tag" && el.name !== "script").toArray();
fs.mkdirSync("src/components/wedding", { recursive: true });
sections.forEach((node, index) => {
  const name = names[index];
  if (!name) throw new Error("Unexpected reference section");
  let imports = "";
  if (name === "Hero") imports += 'import Navigation from "@/components/navigation";\n';
  if (name === "Rsvp") imports += 'import RsvpForm from "@/components/rsvp-form";\n';
  fs.writeFileSync(`src/components/wedding/${name}.tsx`, `${imports}\nexport default function ${name}() {\n  return (\n${jsx(node, 2)}\n  );\n}\n`);
});

for (const route of ["event/ceremony", "event/reception", "changelog", "license", "style-guide", "404"]) {
  const page = load(fs.readFileSync(`${sourceRoot}/${route}.html`, "utf8"));
  const dest = route === "404" ? "src/components/not-found-content.tsx" : `src/app/${route}/page.tsx`;
  const content = page("body").children().toArray().map((el) => jsx(el, 3)).filter(Boolean).join("\n");
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, `import Navigation from "@/components/navigation";\n${route === "404" ? "" : `import type { Metadata } from "next";\n\nexport const metadata: Metadata = { title: ${JSON.stringify(page("title").text().replace(" - Webflow HTML Website Template", ""))} };\n`}\nexport default function Page() {\n  return (\n    <>\n${content}\n    </>\n  );\n}\n`);
}
console.log(`Imported ${sections.length} homepage sections and 6 linked pages.`);
