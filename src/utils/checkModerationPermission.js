module.exports = async (interaction, targetUser) => {
  const commandName = interaction.commandName;

  if (!targetUser) {
    return "Cet utilisateur n'existe pas sur le serveur.";
  }

  if (targetUser.id === interaction.member.id) {
    return `Vous ne pouvez pas vous ${commandName} vous même.`;
  }

  if (targetUser.id === interaction.guild.ownerId) {
    return `Vous ne pouvez pas ${commandName} ${targetUser} car il est le propriétaire du serveur.`;
  }

  const targetUserRolePosition = targetUser.roles.highest.position; // Highest role of the target user
  const requestUserRolePosition = interaction.member.roles.highest.position; // Highest role of the user running the command
  const botRolePosition = interaction.guild.members.me.roles.highest.position; // Highest role of the bot

  if (
    targetUserRolePosition >= requestUserRolePosition &&
    interaction.member.id !== interaction.guild.ownerId
  ) {
    return `Vous ne pouvez pas ${commandName} ${targetUser} car il a un rôle du même niveau ou supérieur au vôtre`;
  }

  if (targetUserRolePosition >= botRolePosition) {
    return `Je ne peux pas ${commandName} ${targetUser} car il a un rôle du même niveau ou supérieur au miens`;
  }

  return false;
};
