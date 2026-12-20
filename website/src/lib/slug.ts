/** URL slug for a lesson: "1.10" + "Introduction of Visual Studio.Net - IDE" -> "1-10-introduction-of-visual-studio-net-ide". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/#/g, ' sharp ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function lessonSlug(code: string, title: string): string {
  return `${code.replace('.', '-')}-${slugify(title)}`;
}

/** Numeric sort key for topic codes ("1.2" < "1.10"). */
export function codeKey(code: string): number {
  const [u, t] = code.split('.').map(Number);
  return u * 100 + t;
}
