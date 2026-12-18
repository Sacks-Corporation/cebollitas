/** Public URL of the web app (no trailing slash). Images under `/email/` and the call-to-action link are built from it. */
export const SITE_URL = 'https://cebollitas-oficial.netlify.app';
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');

export const SITE_RENEWAL_DEFAULT_SUBJECT = 'Nos estamos renovando';

/** Fixed, pre-designed announcement (table-based, inline-styled HTML for mail clients). Takes no input. */
export function renderSiteRenewal(): string {
  return `<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Nos estamos renovando</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&amp;family=Outfit:wght@600;700&amp;display=swap" rel="stylesheet">
<style>
  body { margin: 0 !important; padding: 0 !important; width: 100% !important; }
  a { color: #2F5F8F; }
  @media only screen and (max-width: 620px) {
    .container { width: 100% !important; }
    .px { padding-left: 24px !important; padding-right: 24px !important; }
    .hero-title { font-size: 40px !important; }
    .hero-rings { display: none !important; }
    .outer { padding: 16px 10px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:#EEF3F9;">
<!-- Preheader: shown by mail clients next to the subject, hidden in the body. -->
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#EEF3F9;opacity:0;">
Renovamos el sitio y ya pueden armar su perfil con imagen y apodo.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#EEF3F9;">
<tr><td align="center" class="outer" style="padding:36px 16px 40px;">

  <!-- Top line -->
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="container" style="width:600px;max-width:600px;">
  <tr><td align="center" style="padding:0 0 16px;font-family:'DM Sans',Arial,Helvetica,sans-serif;font-size:13px;line-height:18px;color:#4A5A70;">
    Novedades de fin de año en Cebollitas Oficial
  </td></tr>
  </table>

  <!-- Card -->
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="container" style="width:600px;max-width:600px;background-color:#FFFFFF;border:1px solid #D6E2EF;border-radius:22px;border-collapse:separate;overflow:hidden;">

  <!-- Header -->
  <tr><td class="px" style="padding:20px 32px;border-bottom:1px solid #E8EEF5;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td valign="middle" style="width:44px;">
        <img src="${SITE_URL}/email/cebollitas-mark.png" width="34" height="34" alt="" style="display:block;border:0;outline:none;">
      </td>
      <td valign="middle" style="font-family:'Outfit',Arial,Helvetica,sans-serif;">
        <div style="font-size:20px;line-height:20px;font-weight:600;letter-spacing:-0.02em;color:#22324A;">cebollitas</div>
        <div style="padding-top:4px;font-family:'DM Sans',Arial,Helvetica,sans-serif;font-size:9px;line-height:10px;font-weight:600;letter-spacing:0.28em;color:#5A6A80;">OFICIAL</div>
      </td>
      <td valign="middle" align="right">
        <span style="display:inline-block;padding:6px 12px;background-color:#EEF4FB;border:1px solid #DCEBFA;border-radius:999px;font-family:'DM Sans',Arial,Helvetica,sans-serif;font-size:12px;line-height:14px;font-weight:600;color:#2F5F8F;white-space:nowrap;">Diciembre 2026</span>
      </td>
    </tr>
    </table>
  </td></tr>

  <!-- Hero -->
  <tr><td style="background-color:#EEF4FB;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td class="px" valign="middle" style="padding:46px 0 44px 40px;">
        <div style="font-family:'DM Sans',Arial,Helvetica,sans-serif;font-size:12px;line-height:14px;font-weight:700;letter-spacing:0.22em;color:#2F5F8F;">NOVEDADES</div>
        <h1 class="hero-title" style="margin:14px 0 0;font-family:'Outfit',Arial,Helvetica,sans-serif;font-size:52px;line-height:1.04;font-weight:700;letter-spacing:-0.03em;color:#1F3550;">Nos estamos<br>renovando</h1>
      </td>
      <td class="hero-rings" valign="middle" align="right" style="width:200px;padding:0;">
        <img src="${SITE_URL}/email/hero-rings.png" width="200" height="200" alt="" style="display:block;border:0;outline:none;">
      </td>
    </tr>
    </table>
  </td></tr>

  <!-- Body -->
  <tr><td class="px" style="padding:40px 40px 34px;font-family:'DM Sans',Arial,Helvetica,sans-serif;">
    <p style="margin:0 0 16px;font-size:16px;line-height:26px;color:#4A5A70;">Queremos anunciarles que, después de un año de muchos eventos, y ya llegando al cierre, decidimos renovar el sitio para ustedes.</p>
    <p style="margin:0 0 24px;font-size:16px;line-height:26px;color:#4A5A70;">Les pedimos que estén atentos a las novedades: se vienen cambios en la plataforma.</p>

    <!-- Profile feature -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#EEF4FB;border:1px solid #DCEBFA;border-radius:16px;border-collapse:separate;">
    <tr>
      <td valign="top" style="width:52px;padding:22px 0 22px 22px;">
        <img src="${SITE_URL}/email/profile-icon.png" width="52" height="52" alt="" style="display:block;border:0;outline:none;">
      </td>
      <td valign="top" style="padding:20px 22px 22px 16px;">
        <div style="font-size:11px;line-height:14px;font-weight:700;letter-spacing:0.2em;color:#2F5F8F;">NUEVO · TU PERFIL</div>
        <div style="padding-top:6px;font-family:'Outfit',Arial,Helvetica,sans-serif;font-size:19px;line-height:24px;font-weight:600;color:#1F3550;">Ya pueden armar su perfil</div>
        <div style="padding-top:6px;font-size:15px;line-height:24px;color:#4A5A70;">Agregamos el módulo de perfil, donde van a poder cargar su imagen y poner su apodo.</div>
      </td>
    </tr>
    </table>

    <p style="margin:32px 0 0;font-family:'Outfit',Arial,Helvetica,sans-serif;font-size:22px;line-height:29px;font-weight:600;color:#22324A;">Así que entren al nuevo sitio loco.</p>

    <!-- Button -->
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;">
    <tr><td align="center" bgcolor="#2F5F8F" style="border-radius:14px;background-color:#2F5F8F;">
      <a href="${SITE_URL}/" target="_blank" style="display:inline-block;padding:16px 28px;font-family:'DM Sans',Arial,Helvetica,sans-serif;font-size:16px;line-height:20px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:14px;">Entrar al nuevo sitio&nbsp;&rarr;</a>
    </td></tr>
    </table>

    <p style="margin:14px 0 0;font-size:13px;line-height:20px;color:#4A5A70;">¿No anda el botón? Copiá este link: <a href="${SITE_URL}/" target="_blank" style="color:#2F5F8F;font-weight:600;">${SITE_HOST}</a></p>
  </td></tr>

  <!-- Signature -->
  <tr><td class="px" style="padding:0 40px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #E8EEF5;">
    <tr>
      <td valign="middle" style="width:58px;padding:26px 0 34px;">
        <img src="${SITE_URL}/email/signature-mark.png" width="44" height="44" alt="" style="display:block;border:0;outline:none;">
      </td>
      <td valign="middle" style="padding:26px 0 34px;font-family:'Outfit',Arial,Helvetica,sans-serif;font-size:17px;line-height:22px;font-weight:600;color:#22324A;">
        La Administración de Cebollitas y Claude
      </td>
    </tr>
    </table>
  </td></tr>

  </table>

  <!-- Footer -->
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="container" style="width:600px;max-width:600px;">
  <tr><td align="center" style="padding:22px 24px 0;font-family:'DM Sans',Arial,Helvetica,sans-serif;font-size:12px;line-height:19px;color:#4A5A70;">
    Recibís este mail porque sos parte de Cebollitas Oficial.
  </td></tr>
  </table>

</td></tr>
</table>
</body>
</html>`;
}
