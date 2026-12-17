const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

/** Shared branded shell (inline CSS + tables for mail clients). `bodyHtml` must already be safe HTML. */
export function renderLayout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:24px 0;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;">
<tr><td style="background-color:#1e3a8a;color:#ffffff;padding:20px 24px;font-size:20px;font-weight:bold;">Cebollitas Oficial</td></tr>
<tr><td style="padding:24px;font-size:16px;line-height:1.5;">
${bodyHtml}
</td></tr>
<tr><td style="padding:16px 24px;background-color:#f9fafb;color:#6b7280;font-size:12px;">Recibiste este correo porque formás parte de Cebollitas Oficial.</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
