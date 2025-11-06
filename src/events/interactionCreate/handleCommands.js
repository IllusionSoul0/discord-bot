const { devs, testServeur } = require("../../../config.json");
const getLocalCommands = require("../../utils/getLocalCommands");
const { messageFlags, MessageFlags } = require("discord.js");

module.exports = async (client, interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const localCommands = getLocalCommands();
  try {
    const commandObject = localCommands.find(
      (cmd) => cmd.name === interaction.commandName
    );

    if (!commandObject) return;

    if (commandObject.devOnly) {
      if (!devs.includes(interaction.member.id)) {
        interaction.reply({
          content:
            "Seulement les développeurs peuvent utiliser cette commande.",
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
    }

    if (commandObject.testOnly) {
      if (!(interaction.guild.id === testServeur)) {
        interaction.reply({
          content: "Cette commande ne peut pas être utilisée ici.",
          flags: MessageFlags.Ephemeral
        });
        return;
      }
    }

    // Check the user permissions
    if (commandObject.permissionsRequired?.length) {
      for (const permission of commandObject.permissionsRequired) {
        if (!interaction.member.permissions.has(permission)) {
          interaction.reply({
            content: `Vous n'avez pas assez de permissions pour la commande ${commandObject.name}.`,
            flags: MessageFlags.Ephemeral,
          });
          return;
        }
      }
    }

    // Check the bot permissions
    if (commandObject.botPermissions?.length) {
      for (const permission of commandObject.botPermissions) {
        const bot = interaction.guild.members.me;

        if (!bot.permissions.has(permission)) {
          interaction.reply({
            content: "Je n'ai pas assez de permissions.",
            flags: MessageFlags.Ephemeral
          });
          return;
        }
      }
    }

    await commandObject.callback(client, interaction);
  } catch (error) {
    console.log(
      `There was an error running the command ${interaction.commandName} : ${error}`
    );
  }
};
