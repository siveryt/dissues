import {
    SlashCommandBuilder,
    ChatInputCommandInteraction,
    PermissionFlagsBits,
} from 'discord.js';
import { githubService } from '../services/github';
import { buildIssueEmbed } from '../utils/embed-builder';
import { issueTracker } from '../storage/issue-tracker';
import { config } from '../config';

// Build repository choices for dropdown
const repoChoices = config.github.repositories.map(repo => ({
    name: repo.label,
    value: `${repo.owner}/${repo.repo}`
}));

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
    .addStringOption((option) => {
        const opt = option
            .setName('repository')
            .setDescription('Repository to fetch the issue from (optional, defaults to configured repo)')
            .setRequired(false);

        // Add choices only if we have multiple repos
        if (repoChoices.length > 1) {
            opt.addChoices(...repoChoices);
        }

        return opt;
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    try {
        const issueNumber = interaction.options.getInteger('number', true);

        // Get repository selection or use default
        const repoSelection = interaction.options.getString('repository');
        let owner: string;
        let repo: string;

        if (repoSelection) {
            [owner, repo] = repoSelection.split('/');
        } else {
            // Use default repository
            owner = config.github.defaultRepo.owner;
            repo = config.github.defaultRepo.repo;
        }

        // Fetch the issue from GitHub
        const issue = await githubService.getIssue(owner, repo, issueNumber);

        // Build the Discord embed
        const embed = buildIssueEmbed(issue, owner, repo);

        // Send the embed
        const message = await interaction.editReply({
            embeds: [embed],
        });

        // Track this message-issue relationship with repo info
        await issueTracker.addEntry(message.id, interaction.channelId, issue.number, owner, repo);

        console.log(`Embedded issue ${owner}/${repo}#${issue.number} in Discord`);
    } catch (error) {
        console.error('Error in issue-embed command:', error);
        await interaction.editReply({
            content: `❌ Failed to fetch GitHub issue. It may not exist or the bot doesn't have access.`,
        });
    }
}
