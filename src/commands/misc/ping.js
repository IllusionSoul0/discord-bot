const embedCreation = require("../../utils/embedCreation");

module.exports = {
  name: "ping",
  description: "Donne le ping du bot",
  // devOnly: Boolean,
  // testOnly: Boolean,
  // options: Object[],
  deleted: false,

  callback: async (client, interaction) => {
    await interaction.deferReply();

    const reply = await interaction.fetchReply();

    const ping = reply.createdTimestamp - interaction.createdTimestamp;

    const embed = embedCreation(interaction, {
      title: "** **\n🏓 Le ping du bot est :",
      description: `**${ping}ms**\n\n** **`,
    });

    interaction.editReply({ embeds: [embed] });
  },
};
