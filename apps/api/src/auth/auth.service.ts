import { HttpException, Inject, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';
import { ENV, Env } from '../config/env';
import { Db } from '../db/pool';
import { SessionUser } from '../common/http';

/**
 * Autenticação dos usuários internos.
 *  AUTH_PROVIDER=local    -> senha com bcrypt na tabela users
 *  AUTH_PROVIDER=supabase -> credenciais validadas no Supabase Auth; o papel/permissões
 *                            continuam na tabela users (vinculada pelo e-mail)
 * Em ambos os casos a API emite a própria sessão (JWT em cookie httpOnly).
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  // hash fictício para manter o tempo de resposta constante quando o e-mail não existe
  private readonly dummyHash = bcrypt.hashSync('pavidez-docs-dummy-password', 10);

  constructor(@Inject(ENV) private readonly env: Env, private readonly db: Db) {}

  /** Mensagem única para bloqueio: não revela se o e-mail existe. */
  static readonly LOCKED_MESSAGE = 'Muitas tentativas de login. Aguarde alguns minutos e tente novamente.';

  /**
   * Bloqueio temporário: LOGIN_MAX_ATTEMPTS erros por e-mail OU por IP dentro de LOGIN_WINDOW_MINUTES.
   * Vale igual para e-mails cadastrados e não cadastrados.
   */
  private async assertNotLocked(email: string, ip: string | null) {
    const win = this.env.LOGIN_WINDOW_MINUTES;
    const row = await this.db.one<{ by_email: number; by_ip: number }>(
      `select
         (select count(*)::int from login_attempts a
           where a.email = $1 and not a.success and a.created_at > now() - make_interval(mins => $3)
             and a.created_at > coalesce((select max(created_at) from login_attempts s where s.email = $1 and s.success), '-infinity')) as by_email,
         (select count(*)::int from login_attempts a
           where $2::inet is not null and a.ip = $2::inet and not a.success and a.created_at > now() - make_interval(mins => $3)) as by_ip`,
      [email, ip, win],
    );
    if (row.by_email >= this.env.LOGIN_MAX_ATTEMPTS || row.by_ip >= this.env.LOGIN_MAX_ATTEMPTS) {
      throw new HttpException({ statusCode: 429, message: AuthService.LOCKED_MESSAGE }, 429);
    }
  }

  private async recordAttempt(email: string, ip: string | null, success: boolean) {
    await this.db.exec('insert into login_attempts (email, ip, success) values ($1, $2::inet, $3)', [email, ip, success]);
    // limpeza: o histórico de tentativas não precisa durar mais que 1 dia
    if (Math.random() < 0.05) await this.db.exec(`delete from login_attempts where created_at < now() - interval '1 day'`);
  }

  async validate(email: string, password: string, ip: string | null = null): Promise<SessionUser> {
    const normalized = email.trim().toLowerCase();
    const safeIp = ip && /^[0-9a-f.:]{3,45}$/i.test(ip) ? ip : null;
    await this.assertNotLocked(normalized, safeIp);
    const row = await this.db.maybe<SessionUser & { password_hash: string | null; active: boolean }>(
      `select u.id, u.name, u.email::text as email, u.password_hash, u.active, r.code as role, r.permissions
         from users u join roles r on r.id = u.role_id where u.email = $1`,
      [normalized],
    );

    let ok = false;
    if (this.env.AUTH_PROVIDER === 'supabase') {
      ok = await this.validateWithSupabase(normalized, password);
    } else {
      ok = await bcrypt.compare(password, row?.password_hash ?? this.dummyHash);
    }
    if (!ok || !row || !row.active) {
      await this.recordAttempt(normalized, safeIp, false);
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }
    await this.recordAttempt(normalized, safeIp, true);

    await this.db.exec('update users set last_login_at = now() where id = $1', [row.id]);
    return { id: row.id, name: row.name, email: row.email, role: row.role, permissions: row.permissions };
  }

  private async validateWithSupabase(email: string, password: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: this.env.SUPABASE_ANON_KEY!, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      return res.ok;
    } catch (e) {
      this.logger.error(`Supabase Auth indisponível: ${(e as Error).message}`);
      return false;
    }
  }

  /** Cria/atualiza a senha do usuário no provedor configurado. */
  async setPassword(userId: string, email: string, password: string) {
    if (this.env.AUTH_PROVIDER === 'supabase') {
      const admin = createClient(this.env.SUPABASE_URL!, this.env.SUPABASE_SERVICE_ROLE_KEY!, {
        auth: { persistSession: false, autoRefreshToken: false },
      }).auth.admin;
      const { data: list } = await admin.listUsers({ page: 1, perPage: 1000 });
      const existing = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
      const { error } = existing
        ? await admin.updateUserById(existing.id, { password })
        : await admin.createUser({ email, password, email_confirm: true });
      if (error) throw new Error(`Supabase Auth: ${error.message}`);
      await this.db.exec('update users set password_changed_at = now() where id = $1', [userId]);
      return;
    }
    const hash = await bcrypt.hash(password, 12);
    // password_changed_at encerra as sessões abertas antes da troca (ver AuthGuard)
    await this.db.exec('update users set password_hash = $2, password_changed_at = now() where id = $1', [userId, hash]);
  }

  sign(user: SessionUser): string {
    return jwt.sign({ sub: user.id, role: user.role }, this.env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: `${this.env.SESSION_HOURS}h`,
      issuer: 'pavidez-docs',
    });
  }
}
