const { EmbedBuilder } = require("discord.js");

module.exports = (interaction, options = {}) => {
  const {
    title,
    description,
    color = 0x646bcc,
    author,
    footer,
    fields,
    image,
    thumbnail,
    timestamp = true,
    showAuthor=true,
    showFooter=true,
  } = options;

  const embed = new EmbedBuilder();

  if (showAuthor) {
    if (!author) {
      const userName = interaction.user.globalName;
      const userIcon = interaction.user.displayAvatarURL({ dynamic: true });
      embed.setAuthor({
        name: userName,
        iconURL: userIcon,
      });
    } else {
      embed.setAuthor(author);
    }
  }

  if (showFooter) {
    if (!footer) {
      var serverIcon = interaction.guild.iconURL({ dynamic: true });
      var serverName = interaction.guild.name;
      embed.setFooter({
        text: serverName,
        iconURL: serverIcon,
      });
    } else {
      embed.setFooter(footer);
    }
  }

  if (fields) {
    for (const field of fields) {
      embed.addFields(field);
    }
  }

  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (color) embed.setColor(color);
  if (image) embed.setImage(image);
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (timestamp) embed.setTimestamp();

  return embed;
};
