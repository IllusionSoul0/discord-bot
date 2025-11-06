const {
  Client,
  Interaction,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  MessageFlags,
} = require("discord.js");
const checkModerationPermission = require("../../utils/checkModerationPermission");
const embedCreation = require("../../utils/embedCreation");

module.exports = {
  /**
   *
   * @param {Client} client
   * @param {Interaction} interaction
   */

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;
    const reason =
      interaction.options.get("reason")?.value || "Aucune raison fournie";

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral,
    });

    let targetUser;

    try {
      targetUser = await interaction.guild.members.fetch(targetUserId);
    } catch (error) {
      await interaction.editReply(
        "L'utilisateur visé n'existe pas dans ce serveur."
      );
      return;
    }

    const permissionError = await checkModerationPermission(
      interaction,
      targetUser
    );

    if (permissionError) {
      await interaction.editReply(permissionError);
      return;
    }

    try {
      const embed = embedCreation(interaction, {
        title: `Un utilisateur a été kick :`,
        description: `${targetUser}\nRaison : ${reason}.`,
        color: "FFA500",
      });
      await targetUser.kick({ reason });
      await interaction.editReply(`Kick réussi de ${targetUser}.`);
      interaction.channel.send({ embeds: [embed] });
    } catch (error) {
      console.log(`There was an error when kicking : ${error}`);
    }
  },

  name: "kick",
  description: "Kick un membre du serveur",
  options: [
    {
      name: "target-user",
      description: "L'utilisateur que vous voulez kick",
      required: true,
      type: ApplicationCommandOptionType.Mentionable,
    },
    {
      name: "reason",
      description: "La raison du kick",
      type: ApplicationCommandOptionType.String,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.KickMembers],
  botPermissions: [PermissionFlagsBits.KickMembers],
  deleted: false,
};
