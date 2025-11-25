import fs from 'fs/promises';
import path from 'path';
import { IssueTrackingData, IssueTrackingEntry } from '../types';

export class IssueTracker {
    private dataPath: string;
    private data: IssueTrackingData;

    constructor(dataPath: string = './data/issues.json') {
        this.dataPath = path.resolve(dataPath);
        this.data = { entries: [] };
    }

    async initialize(): Promise<void> {
        try {
            const dir = path.dirname(this.dataPath);
            await fs.mkdir(dir, { recursive: true });

            try {
                const content = await fs.readFile(this.dataPath, 'utf-8');
                this.data = JSON.parse(content);
            } catch (error) {
                // File doesn't exist yet, use empty data
                await this.save();
            }

            console.log(`Issue tracker initialized with ${this.data.entries.length} entries`);
        } catch (error) {
            console.error('Error initializing issue tracker:', error);
            throw error;
        }
    }

    async addEntry(
        messageId: string,
        channelId: string,
        issueNumber: number,
        owner: string,
        repo: string
    ): Promise<void> {
        const entry: IssueTrackingEntry = {
            messageId,
            channelId,
            issueNumber,
            owner,
            repo,
            createdAt: new Date().toISOString(),
        };

        this.data.entries.push(entry);
        await this.save();
        console.log(`Added tracking entry: message ${messageId} -> issue ${owner}/${repo}#${issueNumber}`);
    }

    getEntriesByIssue(issueNumber: number, owner: string, repo: string): IssueTrackingEntry[] {
        return this.data.entries.filter((entry) =>
            entry.issueNumber === issueNumber &&
            entry.owner === owner &&
            entry.repo === repo
        );
    }

    getEntryByMessage(messageId: string): IssueTrackingEntry | undefined {
        return this.data.entries.find((entry) => entry.messageId === messageId);
    }

    async removeEntry(messageId: string): Promise<void> {
        this.data.entries = this.data.entries.filter(
            (entry) => entry.messageId !== messageId
        );
        await this.save();
    }

    private async save(): Promise<void> {
        try {
            await fs.writeFile(
                this.dataPath,
                JSON.stringify(this.data, null, 2),
                'utf-8'
            );
        } catch (error) {
            console.error('Error saving issue tracker data:', error);
            throw error;
        }
    }
}

export const issueTracker = new IssueTracker();
