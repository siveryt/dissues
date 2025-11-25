import {
    SlashCommandBuilder,
    ChatInputCommandInteraction,
    PermissionFlagsBits,
} from 'discord.js';
import { githubService } from '../services/github';
import { buildIssueEmbed } from '../utils/embed-builder';
import { issueTracker } from '../storage/issue-tracker';

export const data = new SlashCommandBuilder()
    .setName('issue-create')
    .setDescription('Create a new GitHub issue')
    .addStringOption((option) =>
        option
            .setName('title')
            .setDescription('The title of the issue')
            .setRequired(true)
    )
    .addStringOption((option) =>
        option
            .setName('body')
            .setDescription('The body/description of the issue')
            .setRequired(true)
    )
    .addStringOption((option) =>
        option
            .setName('labels')
            .setDescription('Comma-separated labels (optional)')
            .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    try {
        const title = interaction.options.getString('title', true);
        const body = interaction.options.getString('body', true);
        const labelsInput = interaction.options.getString('labels');
        const labels = labelsInput
            ? labelsInput.split(',').map((l) => l.trim())
            : undefined;

        // Create the issue on GitHub
        const issue = await githubService.createIssue(title, body, labels);

        // Build the Discord embed
        const embed = buildIssueEmbed(issue);

        // Send the embed
        const message = await interaction.editReply({
            embeds: [embed],
        });

        // Track this message-issue relationship
        await issueTracker.addEntry(message.id, interaction.channelId, issue.number);

        console.log(`Created issue #${issue.number} and posted to Discord`);
    } catch (error) {
        console.error('Error in issue-create command:', error);
        await interaction.editReply({
            content: '❌ Failed to create GitHub issue. Please check the bot logs.',
        });
    }
}
