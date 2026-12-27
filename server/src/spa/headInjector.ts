export interface ExtraHeadMetaTag {
  name?: string;
  property?: string;
  content: string;
}

export type OpenGraphType = 'website' | 'article' | 'book' | 'profile';

export interface PageHeadMeta {
  /** HTTP status for the document; 404 when the URL names a record that does not exist. */
  status?: 200 | 404;
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogType?: OpenGraphType;
  ogImageUrl?: string;
  extraMeta?: ReadonlyArray<ExtraHeadMetaTag>;
}

const LEGACY_DEMO_ORIGIN_PATTERN = /https?:\/\/demo\.xilvora\.ink/gi;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildCanonicalUrl(publicOrigin: string, canonicalPath?: string): string {
  const normalizedOrigin = publicOrigin.trim().replace(/\/+$/, '');
  if (!canonicalPath || canonicalPath.trim().length === 0) {
    return `${normalizedOrigin}/`;
  }
  const normalizedPath = canonicalPath.startsWith('/')
    ? canonicalPath
    : `/${canonicalPath}`;
  return `${normalizedOrigin}${normalizedPath}`;
}

function replaceOrInsertBeforeHeadEnd(
  html: string,
  pattern: RegExp,
  replacement: string,
): string {
  if (pattern.test(html)) {
    return html.replace(pattern, () => replacement);
  }
  return html.replace(/<\/head>/i, () => `    ${replacement}\n  </head>`);
}

export function injectHeadMeta(
  templateHtml: string,
  publicOrigin: string,
  meta?: PageHeadMeta,
): string {
  const normalizedOrigin = publicOrigin.trim().replace(/\/+$/, '');
  let html = templateHtml.replace(
    LEGACY_DEMO_ORIGIN_PATTERN,
    () => normalizedOrigin,
  );

  const canonicalUrl = buildCanonicalUrl(normalizedOrigin, meta?.canonicalPath);
  const escapedCanonicalUrl = escapeHtml(canonicalUrl);

  html = replaceOrInsertBeforeHeadEnd(
    html,
    /<meta\b[^>]*\bproperty=["']og:url["'][^>]*>/i,
    `<meta property="og:url" content="${escapedCanonicalUrl}" />`,
  );

  html = replaceOrInsertBeforeHeadEnd(
    html,
    /<link\b[^>]*\brel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" href="${escapedCanonicalUrl}" />`,
  );

  if (meta?.title !== undefined) {
    const escapedTitle = escapeHtml(meta.title);
    html = replaceOrInsertBeforeHeadEnd(
      html,
      /<title\b[^>]*>[\s\S]*?<\/title>/i,
      `<title>${escapedTitle}</title>`,
    );
    html = replaceOrInsertBeforeHeadEnd(
      html,
      /<meta\b[^>]*\bproperty=["']og:title["'][^>]*>/i,
      `<meta property="og:title" content="${escapedTitle}" />`,
    );
  }

  if (meta?.description !== undefined) {
    const escapedDescription = escapeHtml(meta.description);
    html = replaceOrInsertBeforeHeadEnd(
      html,
      /<meta\b[^>]*\bname=["']description["'][^>]*>/i,
      `<meta name="description" content="${escapedDescription}" />`,
    );
    html = replaceOrInsertBeforeHeadEnd(
      html,
      /<meta\b[^>]*\bproperty=["']og:description["'][^>]*>/i,
      `<meta property="og:description" content="${escapedDescription}" />`,
    );
  }

  if (meta?.ogType !== undefined) {
    const escapedOgType = escapeHtml(meta.ogType);
    html = replaceOrInsertBeforeHeadEnd(
      html,
      /<meta\b[^>]*\bproperty=["']og:type["'][^>]*>/i,
      `<meta property="og:type" content="${escapedOgType}" />`,
    );
  }

  if (meta?.ogImageUrl !== undefined) {
    const escapedOgImage = escapeHtml(meta.ogImageUrl);
    html = replaceOrInsertBeforeHeadEnd(
      html,
      /<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/i,
      `<meta property="og:image" content="${escapedOgImage}" />`,
    );
  }

  if (meta?.extraMeta && meta.extraMeta.length > 0) {
    const renderedTags: string[] = [];

    for (const tag of meta.extraMeta) {
      const attrs: string[] = [];
      if (tag.name && tag.name.trim().length > 0) {
        attrs.push(`name="${escapeHtml(tag.name.trim())}"`);
      }
      if (tag.property && tag.property.trim().length > 0) {
        attrs.push(`property="${escapeHtml(tag.property.trim())}"`);
      }
      if (attrs.length === 0) {
        continue;
      }
      attrs.push(`content="${escapeHtml(tag.content)}"`);
      renderedTags.push(`    <meta ${attrs.join(' ')} />`);
    }

    if (renderedTags.length > 0) {
      const block = renderedTags.join('\n');
      html = html.replace(/<\/head>/i, () => `${block}\n  </head>`);
    }
  }

  return html;
}
