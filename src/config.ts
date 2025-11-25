import dotenv from 'dotenv';

dotenv.config();

export interface Repository {
    owner: string;
    repo: string;
    label: string; // Display name for dropdown
}

interface Config {
    discord: {
        token: string;
        clientId: string;
    };
    github: {
        appId: string;
        privateKey: string;
        installationId: string;
        defaultRepo: Repository;
        repositories: Repository[];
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

function parseRepositories(): Repository[] {
    const reposEnv = process.env.GITHUB_REPOS;
    if (!reposEnv) {
        // If no repos specified, use legacy single repo
        const owner = getEnvVar('GITHUB_OWNER');
        const repo = getEnvVar('GITHUB_REPO');
        return [{
            owner,
            repo,
            label: `${owner}/${repo}`
        }];
    }

    // Format: "owner1/repo1:Label 1,owner2/repo2:Label 2"
    return reposEnv.split(',').map(entry => {
        const [repoPath, label] = entry.trim().split(':');
        const [owner, repo] = repoPath.split('/');

        if (!owner || !repo) {
            throw new Error(`Invalid repository format: ${entry}. Expected format: owner/repo:Label`);
        }

        return {
            owner,
            repo,
            label: label || `${owner}/${repo}`
        };
    });
}

function getDefaultRepository(repositories: Repository[]): Repository {
    const defaultRepoPath = process.env.GITHUB_DEFAULT_REPO;

    if (defaultRepoPath) {
        const [owner, repo] = defaultRepoPath.split('/');
        const found = repositories.find(r => r.owner === owner && r.repo === repo);

        if (!found) {
            throw new Error(`Default repository ${defaultRepoPath} not found in GITHUB_REPOS list`);
        }

        return found;
    }

    // If no default specified, use the first repository
    return repositories[0];
}

export const config: Config = (() => {
    const repositories = parseRepositories();
    const defaultRepo = getDefaultRepository(repositories);

    // Read private key from file or environment variable
    let privateKey = process.env.GITHUB_APP_PRIVATE_KEY || '';

    // If private key path is provided, read from file
    if (process.env.GITHUB_APP_PRIVATE_KEY_PATH) {
        try {
            const fs = require('fs');
            privateKey = fs.readFileSync(process.env.GITHUB_APP_PRIVATE_KEY_PATH, 'utf-8');
        } catch (error) {
            console.error('Error reading private key file:', error);
            throw new Error('Failed to read GitHub App private key file');
        }
    }

    // Validate GitHub App configuration
    if (!process.env.GITHUB_APP_ID || !privateKey || !process.env.GITHUB_APP_INSTALLATION_ID) {
        throw new Error(
            'Missing GitHub App configuration. Required: GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY (or GITHUB_APP_PRIVATE_KEY_PATH), and GITHUB_APP_INSTALLATION_ID'
        );
    }

    return {
        discord: {
            token: getEnvVar('DISCORD_TOKEN'),
            clientId: getEnvVar('DISCORD_CLIENT_ID'),
        },
        github: {
            appId: getEnvVar('GITHUB_APP_ID'),
            privateKey: privateKey,
            installationId: getEnvVar('GITHUB_APP_INSTALLATION_ID'),
            defaultRepo,
            repositories,
        },
        webhook: {
            port: parseInt(process.env.WEBHOOK_PORT || '3000', 10),
            secret: getEnvVar('WEBHOOK_SECRET'),
            path: process.env.WEBHOOK_PATH || '/webhook/github',
        },
    };
})();
