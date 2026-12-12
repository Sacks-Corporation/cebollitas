import { escapeHtml, renderLayout } from './layout';

export const ANNOUNCEMENT_SIGNATURE = 'La administración de Cebollitas';

/** Blank line -> new paragraph, single newline -> `<br>`. Input is HTML-escaped first. */
function renderParagraphs(message: string): string {
  return message
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p style="margin:0 0 16px 0;">${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

export function renderAnnouncement({ title, message }: { title: string; message: string }): string {
  const body = `<h1 style="margin:0 0 16px 0;font-size:22px;color:#1e3a8a;">${escapeHtml(title)}</h1>
${renderParagraphs(message)}
<p style="margin:24px 0 0 0;color:#374151;">${ANNOUNCEMENT_SIGNATURE}</p>`;
  return renderLayout(title, body);
}
