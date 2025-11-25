import express, { Express, Request, Response } from 'express';
import crypto from 'crypto';
import { Client } from 'discord.js';
import { config } from '../config';
import { GitHubWebhookPayload } from '../types';
import { handleIssueEvent } from './handlers';

export class WebhookServer {
    private app: Express;
    private client: Client;

    constructor(client: Client) {
        this.app = express();
        this.client = client;
        this.setupMiddleware();
        this.setupRoutes();
    }

    private setupMiddleware(): void {
        // Parse JSON bodies
        this.app.use(express.json());
    }

    private setupRoutes(): void {
        // Health check endpoint
        this.app.get('/health', (req: Request, res: Response) => {
            res.json({ status: 'ok', timestamp: new Date().toISOString() });
        });

        // GitHub webhook endpoint
        this.app.post(config.webhook.path, async (req: Request, res: Response) => {
            try {
                // Verify webhook signature
                const signature = req.headers['x-hub-signature-256'] as string;
                if (!this.verifySignature(signature, req.body)) {
                    console.warn('Invalid webhook signature');
                    res.status(401).json({ error: 'Invalid signature' });
                    return;
                }

                const event = req.headers['x-github-event'] as string;

                // Only handle issue events
                if (event === 'issues') {
                    const payload = req.body as GitHubWebhookPayload;
                    await handleIssueEvent(payload, this.client);
                } else if (event === 'ping') {
                    console.log('Received GitHub webhook ping');
                } else {
                    console.log(`Ignoring GitHub event: ${event}`);
                }

                res.status(200).json({ received: true });
            } catch (error) {
                console.error('Error handling webhook:', error);
                res.status(500).json({ error: 'Internal server error' });
            }
        });
    }

    private verifySignature(signature: string, body: any): boolean {
        if (!signature) {
            return false;
        }

        const hmac = crypto.createHmac('sha256', config.webhook.secret);
        const digest = 'sha256=' + hmac.update(JSON.stringify(body)).digest('hex');

        return crypto.timingSafeEqual(
            Buffer.from(signature),
            Buffer.from(digest)
        );
    }

    start(): void {
        this.app.listen(config.webhook.port, () => {
            console.log(`Webhook server listening on port ${config.webhook.port}`);
            console.log(`Webhook endpoint: http://localhost:${config.webhook.port}${config.webhook.path}`);
        });
    }
}
