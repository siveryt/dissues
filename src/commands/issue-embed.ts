import {
    SlashCommandBuilder,
    ChatInputCommandInteraction,
    PermissionFlagsBits,
} from 'discord.js';
import { githubService } from '../services/github';
import { buildIssueEmbed } from '../utils/embed-builder';
import { issueTracker } from '../storage/issue-tracker';

export const data = new SlashCommandBuilder()
    .setName('issue-embed')
    .setDescription('Embed an existing GitHub issue')
    .addIntegerOption((option) =>
        option
            .setName('number')
            .setDescription('The issue number')
            .setRequired(true)
            .setMinValue(1)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    try {
        const issueNumber = interaction.options.getInteger('number', true);

        // Fetch the issue from GitHub
        const issue = await githubService.getIssue(issueNumber);

        // Build the Discord embed
        const embed = buildIssueEmbed(issue);

        // Send the embed
        const message = await interaction.editReply({
            embeds: [embed],
        });

        // Track this message-issue relationship
        await issueTracker.addEntry(message.id, interaction.channelId, issue.number);

        console.log(`Embedded issue #${issue.number} in Discord`);
    } catch (error) {
        console.error('Error in issue-embed command:', error);
        await interaction.editReply({
            content: `❌ Failed to fetch GitHub issue. It may not exist or the bot doesn't have access.`,
        });
    }
}
