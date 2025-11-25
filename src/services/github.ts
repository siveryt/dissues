import { Octokit } from '@octokit/rest';
import { config } from '../config';
import { GitHubIssue } from '../types';

export class GitHubService {
    private octokit: Octokit;

    constructor() {
        this.octokit = new Octokit({
            auth: config.github.token,
        });
    }

    async createIssue(
        title: string,
        body: string,
        labels?: string[]
    ): Promise<GitHubIssue> {
        try {
            const response = await this.octokit.issues.create({
                owner: config.github.owner,
                repo: config.github.repo,
                title,
                body,
                labels,
            });

            return response.data as GitHubIssue;
        } catch (error) {
            console.error('Error creating GitHub issue:', error);
            throw new Error('Failed to create GitHub issue');
        }
    }

    async getIssue(issueNumber: number): Promise<GitHubIssue> {
        try {
            const response = await this.octokit.issues.get({
                owner: config.github.owner,
                repo: config.github.repo,
                issue_number: issueNumber,
            });

            return response.data as GitHubIssue;
        } catch (error) {
            console.error(`Error fetching GitHub issue #${issueNumber}:`, error);
            throw new Error(`Failed to fetch GitHub issue #${issueNumber}`);
        }
    }
}

export const githubService = new GitHubService();
