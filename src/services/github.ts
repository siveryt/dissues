import { Octokit } from '@octokit/rest';
import { createAppAuth } from '@octokit/auth-app';
import { config } from '../config';
import { GitHubIssue } from '../types';

export class GitHubService {
    private octokit: Octokit;

    constructor() {
        // Initialize Octokit with GitHub App authentication
        this.octokit = new Octokit({
            authStrategy: createAppAuth,
            auth: {
                appId: config.github.appId,
                privateKey: config.github.privateKey,
                installationId: config.github.installationId,
            },
        });

        console.log('GitHub App authentication initialized');
    }

    async createIssue(
        owner: string,
        repo: string,
        title: string,
        body: string,
        labels?: string[]
    ): Promise<GitHubIssue> {
        try {
            const response = await this.octokit.issues.create({
                owner,
                repo,
                title,
                body,
                labels,
            });

            return response.data as GitHubIssue;
        } catch (error) {
            console.error(`Error creating GitHub issue in ${owner}/${repo}:`, error);
            throw new Error(`Failed to create GitHub issue in ${owner}/${repo}`);
        }
    }

    async getIssue(owner: string, repo: string, issueNumber: number): Promise<GitHubIssue> {
        try {
            const response = await this.octokit.issues.get({
                owner,
                repo,
                issue_number: issueNumber,
            });

            return response.data as GitHubIssue;
        } catch (error) {
            console.error(`Error fetching GitHub issue ${owner}/${repo}#${issueNumber}:`, error);
            throw new Error(`Failed to fetch GitHub issue ${owner}/${repo}#${issueNumber}`);
        }
    }
}

export const githubService = new GitHubService();
