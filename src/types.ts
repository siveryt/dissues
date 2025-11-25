export interface IssueTrackingEntry {
    messageId: string;
    channelId: string;
    issueNumber: number;
    owner: string;
    repo: string;
    createdAt: string;
}

export interface IssueTrackingData {
    entries: IssueTrackingEntry[];
}

export interface GitHubIssue {
    number: number;
    title: string;
    body: string | null;
    state: 'open' | 'closed';
    html_url: string;
    created_at: string;
    updated_at: string;
    closed_at: string | null;
    user: {
        login: string;
        avatar_url: string;
    };
    labels: Array<{
        name: string;
        color: string;
    }>;
    assignees: Array<{
        login: string;
    }>;
}

export interface GitHubWebhookPayload {
    action: string;
    issue: GitHubIssue;
    repository: {
        name: string;
        owner: {
            login: string;
        };
    };
}
