// Plain, accessible email templates: semantic HTML with a lang attribute, real headings, a single
// readable column, sufficient contrast, no images, and a plain-text version of every message.
// All user-supplied values are HTML-escaped.

export interface Row {
  label: string;
  value: string;
}

const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

export interface TemplateParts {
  /** Hidden preview line shown by inbox list views */
  preheader: string;
  heading: string;
  intro: string[];
  rows: Row[];
  outro?: string[];
  link?: { href: string; label: string };
}

export function renderEmail(parts: TemplateParts): { html: string; text: string } {
  const p = (t: string) => `<p style="margin:0 0 16px">${escapeHtml(t)}</p>`;
  const rows = parts.rows
    .filter((r) => r.value)
    .map(
      (r) =>
        `<tr><th scope="row" style="text-align:left;vertical-align:top;padding:6px 16px 6px 0;font-weight:600">${escapeHtml(r.label)}</th>` +
        `<td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(r.value)}</td></tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(parts.heading)}</title></head>
<body style="margin:0;padding:24px;background:#ffffff;color:#1f1a14;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(parts.preheader)}</div>
<main style="max-width:600px;margin:0 auto">
<h1 style="font-size:22px;margin:0 0 16px;color:#4a3214">${escapeHtml(parts.heading)}</h1>
${parts.intro.map(p).join('\n')}
${rows ? `<table role="presentation" style="border-collapse:collapse;margin:0 0 16px">${rows}</table>` : ''}
${(parts.outro ?? []).map(p).join('\n')}
${parts.link ? `<p style="margin:0 0 16px"><a href="${escapeHtml(parts.link.href)}" style="color:#6e3d21">${escapeHtml(parts.link.label)}</a></p>` : ''}
<p style="margin:24px 0 0;color:#463c32;font-size:14px">Hakuna Matata Tanzania · Arusha · Dar es Salaam · Zanzibar</p>
</main>
</body>
</html>`;

  const text = [
    parts.heading,
    '',
    ...parts.intro.flatMap((t) => [t, '']),
    ...parts.rows.filter((r) => r.value).map((r) => `${r.label}: ${r.value}`),
    '',
    ...(parts.outro ?? []).flatMap((t) => [t, '']),
    ...(parts.link ? [`${parts.link.label}: ${parts.link.href}`, ''] : []),
    'Hakuna Matata Tanzania · Arusha · Dar es Salaam · Zanzibar',
  ].join('\n');

  return { html, text };
}

export const formatUsd = (n: number): string => `US$${n.toLocaleString('en-US')}`;
