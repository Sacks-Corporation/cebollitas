import { Controller, HttpCode, Logger, Post } from '@nestjs/common';
import { createAccessToken } from '../../common/auth/tokens';
import { httpError } from '../../common/http-errors';
import { pyModel, pyStr } from '../../common/validation/py-schema';
import { ValidateRequest, VBody } from '../../common/validation/request-validation';
import { serializeUser } from '../users/users.schemas';
import { AuthService } from './auth.service';

const AuthGoogleRequest = pyModel({ token: pyStr() }, { name: 'AuthGoogleRequest' });

/** Flattens an error and its `cause` chain into one line. */
function describeError(error: unknown): string {
  const parts: string[] = [];
  let current: unknown = error;
  while (current && parts.length < 5) {
    if (current instanceof Error) {
      const code = (current as { code?: unknown }).code;
      parts.push(code ? `${current.message} [${String(code)}]` : current.message);
      current = current.cause;
    } else {
      parts.push(String(current));
      break;
    }
  }
  return parts.join(' <- caused by: ');
}

@Controller('api/auth')
export class AuthController {
  private readonly logger = new Logger('AuthController');

  constructor(private readonly auth: AuthService) {}

  @Post('google')
  @HttpCode(200)
  @ValidateRequest({ body: AuthGoogleRequest })
  async loginWithGoogle(@VBody() payload: { token: string }) {
    let email: string;
    try {
      email = await this.auth.verifyGoogleToken(payload.token);
    } catch (error) {
      // Never log the token itself; the message (plus its cause, e.g. a failed
      // fetch of Google's certs) is enough to tell network vs. config vs. bad token.
      this.logger.warn(`Google token verification failed: ${describeError(error)}`);
      throw httpError(401, 'No pudimos validar tu cuenta de Google.');
    }

    const user = await this.auth.findUserByEmail(email);
    if (!user) throw httpError(403, 'Tu cuenta no está autorizada para acceder a Cebollitas Oficial.');

    const token = createAccessToken({ userId: user.id, email: user.email, name: user.name });
    return { token, user: serializeUser(user) };
  }
}
