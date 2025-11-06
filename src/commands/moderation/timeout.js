const {
  Client,
  Interaction,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  MessageFlags,
} = require("discord.js");
const parse = require("parse-duration").default;
const checkModerationPermission = require("../../utils/checkModerationPermission");
const embedCreation = require("../../utils/embedCreation");

module.exports = {
  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;
    const duration = interaction.options.get("duration").value;
    const reason =
      interaction.options.get("reason")?.value || "Aucune raison fournie.";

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

    if (targetUser.user.bot) {
      await interaction.editReply("Je ne peux pas timeout un bot.");
      return;
    }

    const msDuration = parse(duration.replace("jour", "d").replace("j", "d"));

    if (msDuration === null) {
      await interaction.editReply(
        "Veuillez fournir une durée de timeout valide."
      );
      return;
    }

    if (msDuration < 5000 || msDuration > 2.419e9) {
      await interaction.editReply(
        "La durée du timeout ne peux pas être moins de 5 secondes ou plus de 28 jours."
      );
      return;
    }

    try {
      const { default: prettyMs } = await import("pretty-ms");

      const readableDuration = prettyMs(msDuration)
        .replace(/d/g, " jour")
        .replace(/h/g, " heure")
        .replace(/m/g, " minute")
        .replace(/s/g, " seconde");

      let title = "";

      if (targetUser.isCommunicationDisabled()) {
        title = "La durée de timeout d'un utilisateur a été mis à jour :";
      } else {
        title = "Un utilisateur a été timeout :";
      }

      const embed = embedCreation(interaction, {
        title: title,
        description: `${targetUser} pour une durée de ${readableDuration}.\nRaison : ${reason}.`,
        color: "FFFF00",
      });
      await targetUser.timeout(msDuration, reason);
      await interaction.editReply(`Timeout réussi de ${targetUser}.`);
      interaction.channel.send({ embeds: [embed] });
    } catch (error) {
      console.log(`There was an error when timing out : ${error}`);
    }
  },

  name: "timeout",
  description: "Timeout un membre du serveur",
  options: [
    {
      name: "target-user",
      description: "L'utilisateur que vous voulez timeout",
      required: true,
      type: ApplicationCommandOptionType.Mentionable,
    },
    {
      name: "duration",
      description: "Durée du timeout (30min, 1h, 1 jour).",
      type: ApplicationCommandOptionType.String,
      required: true,
    },
    {
      name: "reason",
      description: "La raison du timeout",
      type: ApplicationCommandOptionType.String,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.MuteMembers],
  botPermissions: [PermissionFlagsBits.MuteMembers],
  deleted: false,
};
