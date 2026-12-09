import {
  ApplicationIntegrationType,
  bold,
  ContainerBuilder,
  InteractionContextType,
  MessageFlags,
  SlashCommandBuilder,
  type ChatInputCommandInteraction,
  type Interaction,
  type User,
} from "discord.js";

const DEFAULT_AVATAR_URL = "https://i.imgur.com/qZQe5UV.png";

// User ki profile details ka UI card banata hai
function createUserCard(targetUser: User) {
  const avatarUrl = targetUser.avatarURL() ?? DEFAULT_AVATAR_URL;

  return new ContainerBuilder().addSectionComponents((section) =>
    section
      .setThumbnailAccessory((thumbnail) =>
        thumbnail.setDescription("User avatar").setURL(avatarUrl)
      )
      .addTextDisplayComponents((text) =>
        text.setContent(bold(targetUser.displayName))
      )
  );
}

// /user slash command ki definition
const data = new SlashCommandBuilder()
  .setName("user")
  .setDescription("Show details about yourself or someone else")
  .setContexts(InteractionContextType.Guild)
  .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
  .addUserOption((option) =>
    option
      .setName("username")
      .setDescription("Choose a user to view their details")
      .setRequired(false)
  );

// Command chalane par reply bhejta hai
async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const selectedUser = interaction.options.getUser("username") ?? interaction.user;

  await interaction.reply({
    components: [createUserCard(selectedUser)],
    flags: MessageFlags.IsComponentsV2,
  });
}

export const user = {
  data,
  execute,
};

// Saari commands yahan jama hoti hain
export const commands = [user];

const commandMap = new Map(
  commands.map((command) => [command.data.name, command])
);

// Incoming slash commands ko handle karta hai
export async function executeInteractionCreate(
  interaction: Interaction
): Promise<void> {
  if (!interaction.isChatInputCommand()) return;

  const command = commandMap.get(interaction.commandName);

  if (!command) {
    await interaction.reply({
      content: "Command not found.",
      ephemeral: true,
    });
    return;
  }

  await command.execute(interaction);
}
