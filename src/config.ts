import dotenv from 'dotenv';

dotenv.config();

interface Config {
    discord: {
        token: string;
        clientId: string;
    };
    github: {
        token: string;
        owner: string;
        repo: string;
    };
    webhook: {
        port: number;
        secret: string;
        path: string;
    };
}

function getEnvVar(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

export const config: Config = {
    discord: {
        token: getEnvVar('DISCORD_TOKEN'),
        clientId: getEnvVar('DISCORD_CLIENT_ID'),
    },
    github: {
        token: getEnvVar('GITHUB_TOKEN'),
        owner: getEnvVar('GITHUB_OWNER'),
        repo: getEnvVar('GITHUB_REPO'),
    },
    webhook: {
        port: parseInt(process.env.WEBHOOK_PORT || '3000', 10),
        secret: getEnvVar('WEBHOOK_SECRET'),
        path: process.env.WEBHOOK_PATH || '/webhook/github',
    },
};
