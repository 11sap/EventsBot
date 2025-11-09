import { Events } from 'discord.js';
import { Event } from '../../utils/structures/Event';
import { Command } from '../../utils/structures/Command';

new Event({
  name: `messageCreate`,
  event: Events.MessageCreate,
  async run(client, msg) {
    await Command.onPrefixCommand(msg);
  },
});




