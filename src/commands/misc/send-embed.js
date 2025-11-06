const { ApplicationCommandOptionType, MessageFlags } = require("discord.js");
const isUrlImage = require("../../utils/isUrlImage");
const embedCreation = require("../../utils/embedCreation");
const isJSONString = require("../../utils/isJSONString");

module.exports = {
  callback: async (client, interaction) => {
    const title = interaction.options.get("title")?.value;
    const description = interaction.options.get("description")?.value;
    const url = interaction.options.get("url")?.value;
    const color = interaction.options.get("color")?.value;
    const thumbnail = interaction.options.get("thumbnail")?.value;
    const image = interaction.options.get("image")?.value;
    // const timestamp = interaction.options.get("timestamp");
    // const author = interaction.options.get("author");
    // const footer = interaction.options.get("footer");
    const fields = interaction.options.get("fields")?.value;

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral,
    });

    try {
      let fieldsContent;
      if (fields) {
        fieldsContent = isJSONString(fields);
        if (fieldsContent === null || !Array.isArray(fieldsContent)) {
          await interaction.editReply(
            "Veuillez rentrer un fields correctement structuré."
          );
          return;
        }

        if (fieldsContent.length === 0) {
          await interaction.editReply("Veuillez entrer au moins un field.");
          return;
        }

        for (const fieldContent of fieldsContent) {
          if (!("name" in fieldContent) || !("value" in fieldContent)) {
            await interaction.editReply(
              'Veuillez renseigner les champs : "name" et "value" pour chaque fields.'
            );
            return;
          }

          for (const key in fieldContent) {
            if (!["name", "value", "inline"].includes(key)) {
              await interaction.editReply(
                'Un des champs renseigné n\'est pas valide (seul "name", "value" et "inline" sont autorisés)'
              );
              return;
            }

            if (key === "inline") {
              if (!["true", "false", true, false].includes(fieldContent[key])) {
                await interaction.editReply(
                  'Le champ inline doit être égale à "true" ou "false"'
                );
                return;
              } else {
                fieldContent[key] = fieldContent[key] === "true";
              }
            }
          }
        }
      }

      if (image && !(await isUrlImage(image))) {
        await interaction.editReply(
          "Veuillez rentrez un url valide pour l'image"
        );
        return;
      }

      if (thumbnail && !(await isUrlImage(thumbnail))) {
        await interaction.editReply(
          "Veuillez rentrez un url valide pour le thumbnail"
        );
        return;
      }

      if (color) {
        const hexVerificatin = /[0-9A-Fa-f]{6}/g; // Regex for 6 caracter hex string
        if (!hexVerificatin.test(color) || color.length !== 6) {
          await interaction.editReply(
            "Veuillez rentrer une chaine de caractère hexadécimale de 6 caractères exactement."
          );
          return;
        }
      }

      const embed = embedCreation(interaction, {
        title: title,
        description: description,
        color: color,
        fields: fieldsContent,
        image: image,
        thumbnail: thumbnail,
      });

      await interaction.editReply("Création de l'embed réussie.");
      interaction.channel.send({ embeds: [embed] });
    } catch (error) {
      console.log(`There was an error when sending an embed : ${error}`);
    }
  },

  name: "send-embed",
  description: "Envoi un embed",
  options: [
    {
      name: "title",
      description: "Titre de l'embed",
      type: ApplicationCommandOptionType.String,
    },
    {
      name: "description",
      description: "Description de l'embed",
      type: ApplicationCommandOptionType.String,
    },
    {
      name: "url",
      description: "Url du titre de l'embed",
      type: ApplicationCommandOptionType.String,
    },
    {
      name: "color",
      description: "Couleur de l'embed (6 caractères code héxadécimal)",
      type: ApplicationCommandOptionType.String,
    },
    {
      name: "thumbnail",
      description:
        "Petite image en haut à droite de l'embed (lien vers l'image)",
      type: ApplicationCommandOptionType.String,
    },
    {
      name: "image",
      description: "Grand image dans l'embed (lien vers l'image)",
      type: ApplicationCommandOptionType.String,
    },
    // Make admin subcommand with these option
    // {
    //   name: "timestamp", // Mettre true
    //   description: "Afficher la date de création de l'embed",
    //   type: ApplicationCommandOptionType.Boolean,
    // },
    // {
    //   name: "author", //Modifier pour faire auto image et nom
    //   description: "Auteur de l'embed",
    //   type: ApplicationCommandOptionType.String,
    // },
    // {
    //   name: "footer", //faire auto (mettre info serveur)
    //   description: "footer de l'embed",
    //   type: ApplicationCommandOptionType.String,
    // },
    {
      name: "fields",
      description:
        'Champs de l\'embed (ex: [{name:"Titre",value:"Texte"}, {name: ...}])',
      type: ApplicationCommandOptionType.String,
    },
  ],
  deleted: false,
};
