require("dotenv").config({ quiet: true });
const { Client, IntentsBitField } = require("discord.js");
const mongoose = require('mongoose')
const eventHandler = require("./handlers/eventHandler");

const client = new Client({
  intents: [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMembers,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent,
  ],
});

(async () => {
  try {
    await mongoose.connect(process.env.MANGODB_URI);
    console.log("👌 Connected to DB.");

    eventHandler(client);
  } catch (error) {
    console.log(`Error : ${error}`);
  }
})();

const token = process.env.TOKEN;
client.login(token);
