// Page numbers of the named destinations in a PDF printed by Chromium (Skia), which writes its objects
// uncompressed. Used to put page numbers in the contents of the course book; no PDF library is needed.

/** @returns {{ pages: number, destinations: Map<string, number> }} */
export function pdfDestinations(buffer) {
  const text = buffer.toString('latin1');
  const objects = new Map();
  for (const m of text.matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) objects.set(Number(m[1]), m[2]);
  const catalog = [...objects.values()].find((body) => /\/Type\s*\/Catalog\b/.test(body));
  if (!catalog) throw new Error('PDF catalog not found');
  const ref = (body, key) => Number(new RegExp(`/${key}\\s+(\\d+) 0 R`).exec(body)?.[1]);

  const pageNumber = new Map();
  const walk = (id) => {
    const body = objects.get(id) ?? '';
    const kids = /\/Kids\s*\[([^\]]*)\]/.exec(body);
    if (kids) for (const k of kids[1].matchAll(/(\d+) 0 R/g)) walk(Number(k[1]));
    else pageNumber.set(id, pageNumber.size + 1);
  };
  walk(ref(catalog, 'Pages'));

  const destinations = new Map();
  const table = objects.get(ref(catalog, 'Dests')) ?? '';
  for (const m of table.matchAll(/\/([^\s[\]<>()/]+)\s*\[(\d+) 0 R/g)) {
    const name = m[1].replace(/#([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    destinations.set(name, pageNumber.get(Number(m[2])));
  }
  return { pages: pageNumber.size, destinations };
}
