import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_PATH = path.resolve(__dirname, '../../.wwebjs_auth');

function findBrowserExecutable() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : [
          '/usr/bin/google-chrome',
          '/usr/bin/chromium',
          '/usr/bin/chromium-browser',
        ];
  return candidates.find((p) => fs.existsSync(p)) || undefined;
}

class WhatsAppManager {
  constructor() {
    this.client = null;
    this.status = 'disconnected'; // disconnected | initializing | qr_ready | authenticated | ready | error
    this.qrCode = '';
    this.connectedNumber = '';
    this.pushname = '';
    this.lastError = '';
  }

  getStatus() {
    return {
      status: this.status,
      qrCode: this.qrCode,
      connectedNumber: this.connectedNumber,
      pushname: this.pushname,
      lastError: this.lastError,
      serverlessUnsupported: Boolean(process.env.VERCEL),
    };
  }

  async connect() {
    if (process.env.VERCEL) {
      this.status = 'error';
      this.lastError = 'WhatsApp Web QR requires a persistent Node.js server (not serverless).';
      return this.getStatus();
    }

    if (this.client && ['initializing', 'qr_ready', 'authenticated', 'ready'].includes(this.status)) {
      return this.getStatus();
    }

    this.status = 'initializing';
    this.qrCode = '';
    this.lastError = '';

    try {
      const pkg = await import('whatsapp-web.js');
      const { Client, LocalAuth } = pkg.default || pkg;

      const executablePath = findBrowserExecutable();
      const puppeteerConfig = {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      };
      if (executablePath) {
        puppeteerConfig.executablePath = executablePath;
      }

      this.client = new Client({
        authStrategy: new LocalAuth({ dataPath: AUTH_PATH }),
        puppeteer: puppeteerConfig,
      });

      this.client.on('qr', (qr) => {
        this.qrCode = qr;
        this.status = 'qr_ready';
        this.lastError = '';
      });

      this.client.on('authenticated', () => {
        this.status = 'authenticated';
        this.qrCode = '';
      });

      this.client.on('ready', () => {
        this.status = 'ready';
        this.qrCode = '';
        this.connectedNumber = this.client?.info?.wid?.user || '';
        this.pushname = this.client?.info?.pushname || 'ONIT WhatsApp';
        console.log(`[WhatsApp] Ready: +${this.connectedNumber} (${this.pushname})`);
      });

      this.client.on('auth_failure', (msg) => {
        this.status = 'error';
        this.lastError = msg || 'Authentication failed';
      });

      this.client.on('disconnected', (reason) => {
        this.status = 'disconnected';
        this.qrCode = '';
        this.connectedNumber = '';
        this.pushname = '';
        this.lastError = reason ? `Disconnected: ${reason}` : '';
        this.client = null;
      });

      this.client.initialize().catch((err) => {
        this.status = 'error';
        this.lastError = err.message || 'Failed to initialize WhatsApp client';
        this.client = null;
      });
    } catch (err) {
      this.status = 'error';
      this.lastError = err.message || 'Unable to load whatsapp-web.js';
      this.client = null;
    }

    return this.getStatus();
  }

  async logout() {
    if (this.client) {
      try {
        await this.client.logout();
      } catch {
        // ignore if not authenticated
      }
      try {
        await this.client.destroy();
      } catch {
        // ignore
      }
    }
    this.client = null;
    this.status = 'disconnected';
    this.qrCode = '';
    this.connectedNumber = '';
    this.pushname = '';
    this.lastError = '';
    return this.getStatus();
  }

  async sendMessage(mobile, text) {
    if (!this.client || this.status !== 'ready') {
      return { sent: false, reason: 'WhatsApp not connected' };
    }
    const digits = String(mobile || '').replace(/\D/g, '');
    if (digits.length < 10) {
      return { sent: false, reason: 'Invalid mobile number' };
    }
    const formatted = digits.length === 10 ? `91${digits}` : digits;
    const chatId = `${formatted}@c.us`;
    await this.client.sendMessage(chatId, text);
    return { sent: true, to: formatted };
  }
}

export const whatsappManager = new WhatsAppManager();
