import { ExecutionContext, HttpException } from '@nestjs/common';
import { BackofficeGuard } from '../../common/auth/guards';
import { createAccessToken } from '../../common/auth/tokens';
import { EmailsController } from './emails.controller';
import { BrevoClient, EmailProviderError } from './brevo.client';
import { AnnouncementCreate, serializeEmail, SiteRenewalCreate } from './emails.schemas';
import { EmailsService } from './emails.service';
import { renderAnnouncement } from './templates/announcement.template';
import { renderSiteRenewal, SITE_URL } from './templates/site-renewal.template';

const detailOf = async (fn: () => unknown) => {
  try {
    await fn();
  } catch (error) {
    const exception = error as HttpException;
    return { status: exception.getStatus(), detail: (exception.getResponse() as { detail: string }).detail };
  }
  throw new Error('expected an HttpException');
};

describe('AnnouncementCreate', () => {
  const valid = { subject: ' Hola ', title: 'Novedades', message: 'Mensaje' };

  it('accepts and strips a valid payload', () => {
    const result = AnnouncementCreate.safeParse(valid);
    expect(result.success && result.data.subject).toBe('Hola');
  });

  it('rejects missing fields', () => {
    const result = AnnouncementCreate.safeParse({});
    expect(!result.success && result.error.issues).toHaveLength(3);
  });

  it('rejects whitespace-only and too long text', () => {
    expect(AnnouncementCreate.safeParse({ ...valid, title: '   ' }).success).toBe(false);
    expect(AnnouncementCreate.safeParse({ ...valid, subject: 'a'.repeat(151) }).success).toBe(false);
    expect(AnnouncementCreate.safeParse({ ...valid, message: 'a'.repeat(10001) }).success).toBe(false);
  });
});

describe('renderAnnouncement', () => {
  it('escapes HTML in title and message', () => {
    const html = renderAnnouncement({ title: '<b>x</b>', message: '<script>alert(1)</script>' });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;');
  });

  it('splits paragraphs and line breaks', () => {
    const html = renderAnnouncement({ title: 'T', message: 'uno\ndos\n\ntres' });
    expect(html).toContain('uno<br>dos</p>');
    expect(html).toContain('>tres</p>');
  });

  it('includes the signature', () => {
    expect(renderAnnouncement({ title: 'T', message: 'M' })).toContain('La administración de Cebollitas');
  });
});

describe('SiteRenewalCreate', () => {
  it('defaults the subject when omitted', () => {
    const result = SiteRenewalCreate.safeParse({});
    expect(result.success && result.data.subject).toBe('Nos estamos renovando');
  });

  it('strips a custom subject', () => {
    const result = SiteRenewalCreate.safeParse({ subject: '  Novedades  ' });
    expect(result.success && result.data.subject).toBe('Novedades');
  });

  it('rejects blank and too long subjects', () => {
    expect(SiteRenewalCreate.safeParse({ subject: '   ' }).success).toBe(false);
    expect(SiteRenewalCreate.safeParse({ subject: '' }).success).toBe(false);
    expect(SiteRenewalCreate.safeParse({ subject: 'a'.repeat(151) }).success).toBe(false);
  });
});

describe('renderSiteRenewal', () => {
  it('contains the title, copy, signature and site URLs', () => {
    const html = renderSiteRenewal();
    expect(html).toContain('<title>Nos estamos renovando</title>');
    expect(html).toContain('Así que entren al nuevo sitio loco.');
    expect(html).toContain('La Administración de Cebollitas y Claude');
    expect(html).toContain(`href="${SITE_URL}/"`);
    expect(html).toContain(`${SITE_URL}/email/hero-rings.png`);
    expect(html).not.toContain('${');
  });
});

describe('serializeEmail', () => {
  it('does not echo the html', () => {
    const out = serializeEmail({ id: '1', type: 'Announcement', html: '<p>x</p>', createdAt: '2026-01-01T00:00:00+00:00' });
    expect(out).not.toHaveProperty('html');
    expect(out.sentAt).toBeNull();
  });
});

describe('EmailsService', () => {
  const users = [
    { id: 'u1', name: 'A', email: 'a@x.com', roles: ['CEBOLLITAS'] },
    { id: 'u2', name: 'B', email: 'b@x.com', roles: ['FUTBOL'] },
    { id: 'u3', name: 'C', email: '', roles: ['CEBOLLITAS'] },
    { id: 'u4', name: 'D', email: 'A@x.com', roles: ['CEBOLLITAS', 'ADMIN'] },
    { id: 'u5', name: 'E', email: 'e@x.com', roles: ['CEBOLLITAS'] },
  ];

  function setup(sendImpl?: () => Promise<unknown>, allowed = users) {
    const stored: Record<string, unknown>[] = [];
    const store = {
      getAllowedUsers: jest.fn().mockResolvedValue(allowed),
      emailsRepo: {
        read: jest.fn().mockImplementation(async () => [...stored]),
        write: jest.fn().mockImplementation(async (data: Record<string, unknown>[]) => {
          stored.length = 0;
          stored.push(...data);
        }),
      },
    };
    const send = jest.fn<Promise<unknown>, [{ recipients: { email: string }[] }]>(
      sendImpl ?? (async () => ({ dryRun: false, messageIds: ['m1'] })),
    );
    const service = new EmailsService(store as never, { send } as unknown as BrevoClient);
    return { service, send, stored };
  }

  const payload = { subject: 'Asunto', title: 'Titulo', message: 'Hola' };

  it('sends only to CEBOLLITAS users with email (deduped) and persists the record', async () => {
    const { service, send, stored } = setup();
    const record = await service.sendAnnouncement(payload, 'admin-1');
    const sent = send.mock.calls[0][0];
    expect(sent.recipients.map((r) => r.email)).toEqual(['a@x.com', 'e@x.com']);
    expect(stored).toHaveLength(1);
    expect(record).toMatchObject({
      type: 'Announcement',
      status: 'SENT',
      recipientsCount: 2,
      createdBy: 'admin-1',
      providerMessageIds: ['m1'],
    });
    expect(record.html).toContain('Titulo');
    expect(JSON.stringify(record)).not.toContain('a@x.com');
  });

  it('stores DRY_RUN status', async () => {
    const { service } = setup(async () => ({ dryRun: true, messageIds: [] }));
    expect((await service.sendAnnouncement(payload, 'x')).status).toBe('DRY_RUN');
  });

  it('stores a FAILED record and answers 502 when the provider fails', async () => {
    const { service, stored } = setup(async () => {
      throw new EmailProviderError();
    });
    const result = await detailOf(() => service.sendAnnouncement(payload, 'x'));
    expect(result).toEqual({ status: 502, detail: 'No se pudo enviar el correo.' });
    expect(stored[0]).toMatchObject({ status: 'FAILED', sentAt: null });
  });

  it('answers 400 without recipients', async () => {
    const { service, send } = setup(undefined, [users[1]]);
    const result = await detailOf(() => service.sendAnnouncement(payload, 'x'));
    expect(result).toEqual({ status: 400, detail: 'No hay destinatarios para enviar el correo.' });
    expect(send).not.toHaveBeenCalled();
  });
});

describe('EmailsService.sendSiteRenewal', () => {
  const users = [
    { id: 'u1', name: 'A', email: 'a@x.com', roles: ['CEBOLLITAS'] },
    { id: 'u2', name: 'B', email: 'b@x.com', roles: ['FUTBOL'] },
    { id: 'u3', name: 'C', email: '', roles: ['CEBOLLITAS'] },
  ];

  function setup() {
    const stored: Record<string, unknown>[] = [];
    const store = {
      getAllowedUsers: jest.fn().mockResolvedValue(users),
      emailsRepo: {
        read: jest.fn().mockImplementation(async () => [...stored]),
        write: jest.fn().mockImplementation(async (data: Record<string, unknown>[]) => {
          stored.length = 0;
          stored.push(...data);
        }),
      },
    };
    const send = jest.fn<Promise<unknown>, [{ subject: string; recipients: { email: string }[] }]>(async () => ({
      dryRun: true,
      messageIds: [],
    }));
    const service = new EmailsService(store as never, { send } as unknown as BrevoClient);
    return { service, send };
  }

  it('stores type SiteRenewal, uses the default subject and never stores addresses', async () => {
    const { service, send } = setup();
    const record = await service.sendSiteRenewal({ subject: 'Nos estamos renovando' }, 'admin-1');
    expect(send.mock.calls[0][0].recipients.map((r) => r.email)).toEqual(['a@x.com']);
    expect(send.mock.calls[0][0].subject).toBe('Nos estamos renovando');
    expect(record).toMatchObject({ type: 'SiteRenewal', status: 'DRY_RUN', recipientsCount: 1, createdBy: 'admin-1' });
    expect(record.html).toContain(SITE_URL);
    expect(record.html).toContain('Nos estamos renovando');
    expect(JSON.stringify(record)).not.toContain('a@x.com');
  });

  it('uses a custom subject', async () => {
    const { service, send } = setup();
    await service.sendSiteRenewal({ subject: 'Hola' }, 'admin-1');
    expect(send.mock.calls[0][0].subject).toBe('Hola');
  });
});

describe('site-renewal route auth', () => {
  it('is protected by the backoffice guard', () => {
    const guards = Reflect.getMetadata('__guards__', EmailsController.prototype.sendSiteRenewal) as unknown[];
    expect(guards).toContain(BackofficeGuard);
  });
});

describe('BackofficeGuard', () => {
  const OLD = process.env.BACKOFFICE_API_KEY;
  beforeAll(() => {
    process.env.BACKOFFICE_API_KEY = 'test-key-123';
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
  });
  afterAll(() => {
    if (OLD === undefined) delete process.env.BACKOFFICE_API_KEY;
    else process.env.BACKOFFICE_API_KEY = OLD;
  });

  const makeCtx = (headers: Record<string, string>) => {
    const request: Record<string, unknown> = { headers };
    const ctx = { switchToHttp: () => ({ getRequest: () => request }) } as unknown as ExecutionContext;
    return { ctx, request };
  };
  const roles = (isAdmin: boolean) => ({ isAdmin: jest.fn().mockResolvedValue(isAdmin) });
  const guard = (isAdmin = false) => new BackofficeGuard(roles(isAdmin) as never);

  it('accepts the right key and sets the backoffice user', async () => {
    const { ctx, request } = makeCtx({ 'x-api-key': 'test-key-123' });
    await expect(guard().canActivate(ctx)).resolves.toBe(true);
    expect(request.user).toMatchObject({ id: 'backoffice-api-key' });
  });

  it('rejects a wrong key with 401', async () => {
    const { ctx } = makeCtx({ 'x-api-key': 'nope' });
    expect(await detailOf(() => guard().canActivate(ctx))).toEqual({ status: 401, detail: 'API key inválida.' });
  });

  it('falls back to JWT + admin without a key (403 when unauthenticated)', async () => {
    const { ctx } = makeCtx({});
    expect((await detailOf(() => guard().canActivate(ctx))).status).toBe(403);
  });

  it('lets an admin JWT through and refuses a non-admin one', async () => {
    const token = createAccessToken({ userId: 'u1', email: 'a@x.com', name: 'A' });
    const a = makeCtx({ authorization: `Bearer ${token}` });
    await expect(guard(true).canActivate(a.ctx)).resolves.toBe(true);
    const b = makeCtx({ authorization: `Bearer ${token}` });
    expect((await detailOf(() => guard(false).canActivate(b.ctx))).status).toBe(403);
  });
});

