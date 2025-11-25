import {
    Client,
    GatewayIntentBits,
    Events,
    REST,
    Routes,
    Collection,
    ChatInputCommandInteraction,
} from 'discord.js';
import { config } from './config';
import { commands } from './commands';
import { issueTracker } from './storage/issue-tracker';
import { WebhookServer } from './webhook/server';

// Extend the Client type to include commands
interface ExtendedClient extends Client {
    commands: Collection<string, any>;
}

async function main() {
    console.log('Starting Discord-GitHub Integration Bot...');

    // Initialize issue tracker
    await issueTracker.initialize();

    // Create Discord client
    const client = new Client({
        intents: [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildMessages,
        ],
    }) as ExtendedClient;

    // Setup command collection
    client.commands = new Collection();
    for (const command of commands) {
        client.commands.set(command.data.name, command);
    }

    // Register slash commands
    const rest = new REST({ version: '10' }).setToken(config.discord.token);

    try {
        console.log('Registering slash commands...');

        await rest.put(
            Routes.applicationCommands(config.discord.clientId),
            { body: commands.map((cmd) => cmd.data.toJSON()) }
        );

        console.log('Successfully registered slash commands');
    } catch (error) {
        console.error('Error registering slash commands:', error);
        process.exit(1);
    }

    // Handle ready event
    client.once(Events.ClientReady, (c) => {
        console.log(`✅ Discord bot ready! Logged in as ${c.user.tag}`);

        // Start webhook server
        const webhookServer = new WebhookServer(client);
        webhookServer.start();
    });

    // Handle command interactions
    client.on(Events.InteractionCreate, async (interaction) => {
        if (!interaction.isChatInputCommand()) return;

        const command = client.commands.get(interaction.commandName);

        if (!command) {
            console.error(`No command matching ${interaction.commandName} was found.`);
            return;
        }

        try {
            await command.execute(interaction as ChatInputCommandInteraction);
        } catch (error) {
            console.error('Error executing command:', error);

            const replyOptions = {
                content: 'There was an error while executing this command!',
                ephemeral: true,
            };

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(replyOptions);
            } else {
                await interaction.reply(replyOptions);
            }
        }
    });

    // Handle errors
    client.on(Events.Error, (error) => {
        console.error('Discord client error:', error);
    });

    process.on('unhandledRejection', (error) => {
        console.error('Unhandled promise rejection:', error);
    });

    // Login to Discord
    try {
        await client.login(config.discord.token);
    } catch (error) {
        console.error('Failed to login to Discord:', error);
        process.exit(1);
    }
}

// Start the bot
main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
