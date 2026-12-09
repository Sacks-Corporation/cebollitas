import { HttpException, Logger } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController.loginWithGoogle', () => {
  afterEach(() => jest.restoreAllMocks());

  it('logs the verification error and its cause (never the token) and answers 401', async () => {
    const networkError = Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' });
    const verifyError = new Error('Failed to retrieve verification certificates', { cause: networkError });
    const auth = { verifyGoogleToken: jest.fn().mockRejectedValue(verifyError) } as unknown as AuthService;
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);

    const call = new AuthController(auth).loginWithGoogle({ token: 'secret-id-token' });

    await expect(call).rejects.toBeInstanceOf(HttpException);
    await call.catch((err: HttpException) => {
      expect(err.getStatus()).toBe(401);
      expect(err.getResponse()).toEqual({ detail: 'No pudimos validar tu cuenta de Google.' });
    });
    expect(warn).toHaveBeenCalledTimes(1);
    const message = String(warn.mock.calls[0][0]);
    expect(message).toBe(
      'Google token verification failed: Failed to retrieve verification certificates' +
        ' <- caused by: socket hang up [ECONNRESET]',
    );
    expect(message).not.toContain('secret-id-token');
  });
});
