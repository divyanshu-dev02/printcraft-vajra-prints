const SVG_NS = "http://www.w3.org/2000/svg";
const mmPerUnit: Record<string, number> = { px: 25.4 / 96, mm: 1, cm: 10, in: 25.4, pt: 25.4 / 72 };
const round = (value: number) => Math.round(value * 100) / 100;

function lengthMm(value: string | null, fallback: number) {
  if (value === null) return fallback * mmPerUnit.px;
  const match = /^(\d+(?:\.\d+)?|\.\d+)\s*(px|mm|cm|in|pt)?$/.exec(value.trim());
  if (!match) throw new Error("Set SVG width and height in mm, cm, in, pt, or px.");
  return Number(match[1]) * mmPerUnit[match[2] || "px"];
}

function shapePath(node: Element) {
  function value(name: string, fallback = 0) {
    const attribute = node.getAttribute(name);
    const number = attribute === null ? fallback : Number(attribute);
    if (!Number.isFinite(number)) throw new Error("Use numeric coordinates inside the SVG viewBox.");
    return number;
  }

  switch (node.localName) {
    case "path":
      return node.getAttribute("d") || "";
    case "rect": {
      const x = value("x"), y = value("y"), w = value("width"), h = value("height");
      if (node.hasAttribute("rx") || node.hasAttribute("ry")) {
        throw new Error("Convert rounded rectangles to paths before uploading.");
      }
      if (w <= 0 || h <= 0) return "";
      return `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
    }
    case "circle":
    case "ellipse": {
      const x = value("cx"), y = value("cy");
      const rx = value(node.localName === "circle" ? "r" : "rx");
      const ry = value(node.localName === "circle" ? "r" : "ry");
      if (rx <= 0 || ry <= 0) return "";
      return `M ${x - rx} ${y} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
    }
    case "line":
      return `M ${value("x1")} ${value("y1")} L ${value("x2")} ${value("y2")}`;
    case "polygon":
    case "polyline":
      return `M ${node.getAttribute("points") || ""} ${node.localName === "polygon" ? "Z" : ""}`;
    default:
      return "";
  }
}

export function measureLaserSvg(text: string) {
  const documentSvg = new DOMParser().parseFromString(text, "image/svg+xml");
  const root = documentSvg.documentElement;
  if (root.localName !== "svg" || root.namespaceURI !== SVG_NS || documentSvg.doctype) {
    throw new Error("Choose a valid SVG file.");
  }
  if (root.hasAttribute("transform") || root.querySelector("[transform], style, [style], use, text, image, svg")) {
    throw new Error("Flatten transforms, text, and linked objects into plain paths before uploading.");
  }
  const box = root.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
  if (box && (box.length !== 4 || !box.every(Number.isFinite) || box[2] <= 0 || box[3] <= 0)) {
    throw new Error("The SVG viewBox must have positive dimensions.");
  }
  const widthMm = lengthMm(root.getAttribute("width"), box?.[2] ?? NaN);
  const heightMm = lengthMm(root.getAttribute("height"), box?.[3] ?? NaN);
  if (!Number.isFinite(widthMm * heightMm) || widthMm <= 0 || heightMm <= 0) {
    throw new Error("The SVG needs positive width and height or a viewBox.");
  }
  const viewBox = box ?? [0, 0, widthMm / mmPerUnit.px, heightMm / mmPerUnit.px];
  const scale = widthMm / viewBox[2];
  if (Math.abs(heightMm / viewBox[3] / scale - 1) > 0.001) {
    throw new Error("The SVG dimensions and viewBox must have the same aspect ratio.");
  }

  const paths: string[] = [];
  let length = 0;
  let pierceCount = 0;
  for (const node of root.querySelectorAll("path, rect, circle, ellipse, polygon, polyline, line")) {
    if (node.closest("defs, symbol, clipPath, mask, pattern, marker")) continue;
    const data = shapePath(node).trim();
    if (!data) continue;
    const geometry = document.createElementNS(SVG_NS, "path");
    geometry.setAttribute("d", data);
    const distance = geometry.getTotalLength();
    if (!Number.isFinite(distance) || distance <= 0) continue;
    paths.push(data);
    length += distance;
    pierceCount += (data.match(/[Mm]/g) || []).length;
  }
  if (!paths.length) throw new Error("The SVG has no measurable cut paths.");
  return {
    widthMm: round(widthMm),
    heightMm: round(heightMm),
    cutLengthMm: round(length * scale),
    areaCm2: round(widthMm * heightMm / 100),
    pierceCount,
    svgPath: paths.join(" "),
    viewBox,
  };
}
