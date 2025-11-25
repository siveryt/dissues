import { EmbedBuilder } from 'discord.js';
import { GitHubIssue } from '../types';
import { config } from '../config';

export function buildIssueEmbed(issue: GitHubIssue): EmbedBuilder {
    const embed = new EmbedBuilder()
        .setTitle(`Issue #${issue.number}: ${issue.title}`)
        .setURL(issue.html_url)
        .setColor(issue.state === 'open' ? 0x28a745 : 0x6f42c1)
        .setTimestamp(new Date(issue.updated_at));

    // Add issue body
    if (issue.body) {
        const truncatedBody = issue.body.length > 500
            ? issue.body.substring(0, 500) + '...'
            : issue.body;
        embed.setDescription(truncatedBody);
    }

    // Add state field
    embed.addFields({
        name: 'State',
        value: issue.state === 'open' ? '🟢 Open' : '🟣 Closed',
        inline: true,
    });

    // Add author field
    embed.addFields({
        name: 'Author',
        value: issue.user.login,
        inline: true,
    });

    // Add labels if any
    if (issue.labels.length > 0) {
        const labelText = issue.labels
            .map((label) => `\`${label.name}\``)
            .join(', ');
        embed.addFields({
            name: 'Labels',
            value: labelText,
            inline: false,
        });
    }

    // Add assignees if any
    if (issue.assignees.length > 0) {
        const assigneeText = issue.assignees
            .map((assignee) => assignee.login)
            .join(', ');
        embed.addFields({
            name: 'Assignees',
            value: assigneeText,
            inline: false,
        });
    }

    // Add repository info in footer
    embed.setFooter({
        text: `${config.github.owner}/${config.github.repo}`,
    });

    // Set author thumbnail
    embed.setThumbnail(issue.user.avatar_url);

    return embed;
}
