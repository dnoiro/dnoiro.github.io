// GitHub Pages serves the HTML directly. Link crawlers need these tags before JS runs.
export const preview = {
  path: 'assets/images/portfolio-preview.png',
  width: 1200,
  height: 630,
  alt: 'Daniel Pacheco, electrical engineering. PCB design and FPGA projects, with a green DP chip.',
};

export function withSocialMeta(html) {
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/);
  if (!title || !description || !canonical) throw new Error('Missing title, description or canonical URL');

  const image = new URL('/' + preview.path, canonical[1]).href;
  const fields = {
    'og:type': 'website',
    'og:site_name': 'Daniel Pacheco',
    'og:title': title,
    'og:description': description,
    'og:url': canonical[1],
    'og:image': image,
    'og:image:type': 'image/png',
    'og:image:width': preview.width,
    'og:image:height': preview.height,
    'og:image:alt': preview.alt,
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': preview.alt,
  };

  const lines = Object.entries(fields).map(([key, value]) => {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const content = String(value).replaceAll('"', '&quot;');
    return `  <meta ${attr}="${key}" content="${content}">`;
  });
  const newline = html.includes('\r\n') ? '\r\n' : '\n';
  // Replace only the fields above, leaving any page-specific metadata intact.
  const stripped = html.replace(/(?:^[\t ]*)?<meta\b[^>]*>[\t ]*(?:\r?\n)?/gim, tag => {
    const key = tag.match(/\s(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1];
    return Object.hasOwn(fields, key) ? '' : tag;
  });
  return stripped.replace(canonical[0], () => [canonical[0], ...lines].join(newline));
}
