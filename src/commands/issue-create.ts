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
    .addStringOption((option) => {
        const opt = option
            .setName('repository')
            .setDescription('Repository to create the issue in (optional, defaults to configured repo)')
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
        const title = interaction.options.getString('title', true);
        const body = interaction.options.getString('body', true);
        const labelsInput = interaction.options.getString('labels');
        const labels = labelsInput
            ? labelsInput.split(',').map((l) => l.trim())
            : undefined;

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

        // Create the issue on GitHub
        const issue = await githubService.createIssue(owner, repo, title, body, labels);

        // Build the Discord embed
        const embed = buildIssueEmbed(issue, owner, repo);

        // Send the embed
        const message = await interaction.editReply({
            embeds: [embed],
        });

        // Track this message-issue relationship with repo info
        await issueTracker.addEntry(message.id, interaction.channelId, issue.number, owner, repo);

        console.log(`Created issue ${owner}/${repo}#${issue.number} and posted to Discord`);
    } catch (error) {
        console.error('Error in issue-create command:', error);
        await interaction.editReply({
            content: '❌ Failed to create GitHub issue. Please check the bot logs.',
        });
    }
}
