import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Bot, Context } from 'grammy';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type {
  MotionNotification,
  TelegramUsers,
} from './telegram.interface.js';

@Injectable()
export class TelegramService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(TelegramService.name);
  private readonly bot: Bot;
  private readonly usersFile: string;

  private users: TelegramUsers = {
    subscribers: [],
    invites: [],
  };

  private botStarted = false;

  constructor(private readonly config: ConfigService) {
    this.bot = new Bot(this.config.getOrThrow<string>('TELEGRAM_BOT_TOKEN'));

    this.usersFile = this.config.get<string>(
      'TELEGRAM_USERS_FILE',
      '/home/admin/bird-berry-data/telegram-users.json',
    );
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.loadUsers();
    this.registerCommands();

    void this.bot
      .start({
        onStart: () => {
          this.botStarted = true;
          this.logger.log('Telegram bot started');
        },
      })
      .catch((error: unknown) => {
        this.logger.error('Telegram bot stopped unexpectedly', error);
      });
  }

  onModuleDestroy(): void {
    if (this.botStarted) {
      this.bot.stop();
      this.logger.log('Telegram bot stopped');
    }
  }

  async notifyMotion(notification: MotionNotification): Promise<void> {
    if (this.users.subscribers.length === 0) {
      this.logger.debug('No Telegram subscribers for motion notification');
      return;
    }

    const date = new Intl.DateTimeFormat('de-DE', {
      dateStyle: 'medium',
      timeStyle: 'medium',
      timeZone: 'Europe/Berlin',
    }).format(notification.recordedAt);

    const message = [
      '🐦 Bewegung im Bird-berry erkannt!',
      '',
      `Zeitpunkt: ${date}`,
      '',
      `🎥 Video ansehen: ${notification.videoUrl}`,
    ].join('\n');

    const results = await Promise.allSettled(
      this.users.subscribers.map((chatId) =>
        this.bot.api.sendMessage(chatId, message),
      ),
    );

    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        this.logger.error(
          `Failed to notify Telegram subscriber ${this.users.subscribers[index]}`,
          result.reason,
        );
      }
    });
  }

  private registerCommands(): void {
    this.bot.command('start', async (ctx) => {
      await this.handleStart(ctx);
    });

    this.bot.command('stop', async (ctx) => {
      await this.handleStop(ctx);
    });

    this.bot.command('help', async (ctx) => {
      await ctx.reply(
        '🐦 Bird-berry Bot\n\n' +
          '/start <invite-token> - Benachrichtigungen aktivieren\n' +
          '/stop - Benachrichtigungen deaktivieren\n' +
          '/help - Hilfe anzeigen',
      );
    });
  }

  private async handleStart(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id.toString();

    if (!chatId) {
      return;
    }

    if (this.users.subscribers.includes(chatId)) {
      await ctx.reply('Du erhältst bereits Benachrichtigungen. 🐦');
      return;
    }

    const inviteToken = String(ctx.match ?? '').trim();

    if (!inviteToken || !this.users.invites.includes(inviteToken)) {
      await ctx.reply('Ungültiger oder bereits verwendeter Einladungscode.');
      return;
    }

    this.users.invites = this.users.invites.filter(
      (token) => token !== inviteToken,
    );
    this.users.subscribers.push(chatId);

    await this.saveUsers();

    this.logger.log(`New Telegram subscriber: ${chatId}`);
    await ctx.reply('Du erhältst ab sofort Bird-berry-Benachrichtigungen! 🐦');
  }

  private async handleStop(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id.toString();

    if (!chatId) {
      return;
    }

    const wasSubscribed = this.users.subscribers.includes(chatId);

    this.users.subscribers = this.users.subscribers.filter(
      (id) => id !== chatId,
    );

    if (wasSubscribed) {
      await this.saveUsers();
      this.logger.log(`Telegram subscriber removed: ${chatId}`);
    }

    await ctx.reply(
      wasSubscribed
        ? 'Du erhältst keine weiteren Benachrichtigungen.'
        : 'Du bist nicht angemeldet.',
    );
  }

  private async loadUsers(): Promise<void> {
    try {
      const content = await readFile(this.usersFile, 'utf8');
      this.users = JSON.parse(content) as TelegramUsers;

      this.logger.log(
        `Loaded ${this.users.subscribers.length} Telegram subscribers`,
      );
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        this.logger.warn('Telegram users file not found. Creating one.');
        await this.saveUsers();
        return;
      }

      throw error;
    }
  }

  private async saveUsers(): Promise<void> {
    const directory = dirname(this.usersFile);
    const temporaryFile = `${this.usersFile}.tmp`;

    await mkdir(directory, { recursive: true });

    await writeFile(temporaryFile, JSON.stringify(this.users, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });

    await rename(temporaryFile, this.usersFile);
  }
}
