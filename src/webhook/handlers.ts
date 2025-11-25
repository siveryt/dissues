import { Client, TextChannel } from 'discord.js';
import { GitHubWebhookPayload } from '../types';
import { githubService } from '../services/github';
import { buildIssueEmbed } from '../utils/embed-builder';
import { issueTracker } from '../storage/issue-tracker';

export async function handleIssueEvent(
    payload: GitHubWebhookPayload,
    client: Client
): Promise<void> {
    const { action, issue, repository } = payload;
    const owner = repository.owner.login;
    const repo = repository.name;

    console.log(`Received GitHub webhook: ${action} for issue ${owner}/${repo}#${issue.number}`);

    // Only handle these actions
    const supportedActions = ['opened', 'edited', 'closed', 'reopened', 'labeled', 'unlabeled'];
    if (!supportedActions.includes(action)) {
        console.log(`Ignoring action: ${action}`);
        return;
    }

    // Find all Discord messages tracking this issue
    const entries = issueTracker.getEntriesByIssue(issue.number, owner, repo);

    if (entries.length === 0) {
        console.log(`No Discord messages tracking issue ${owner}/${repo}#${issue.number}`);
        return;
    }

    console.log(`Updating ${entries.length} Discord message(s) for issue ${owner}/${repo}#${issue.number}`);

    // Update all messages with the new issue data
    for (const entry of entries) {
        try {
            const channel = await client.channels.fetch(entry.channelId);

            if (!channel || !channel.isTextBased()) {
                console.warn(`Channel ${entry.channelId} not found or not text-based`);
                continue;
            }

            const message = await (channel as TextChannel).messages.fetch(entry.messageId);

            if (!message) {
                console.warn(`Message ${entry.messageId} not found`);
                continue;
            }

            // Fetch the latest issue data to ensure we have all fields
            const latestIssue = await githubService.getIssue(owner, repo, issue.number);

            // Build updated embed
            const embed = buildIssueEmbed(latestIssue, owner, repo);

            // Update the message
            await message.edit({ embeds: [embed] });

            console.log(`Updated message ${entry.messageId} in channel ${entry.channelId}`);
        } catch (error) {
            console.error(`Error updating message ${entry.messageId}:`, error);
        }
    }
}
