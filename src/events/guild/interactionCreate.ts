import { Events } from 'discord.js';
import { Event } from '../../utils/structures/Event';
import { Command } from '../../utils/structures/Command';
import { Component } from '../../utils/structures/Component';
import { Modal } from '../../utils/structures/Modal';

new Event({
  name: `interactionCreate`,
  event: Events.InteractionCreate,
  async run(client, interaction) {
    if (interaction.isCommand()) await Command.onSlashCommand(interaction);
    if (interaction.isAutocomplete()) Command.onAutocomplete(interaction);
    if (interaction.isButton()) Component.onComponent(interaction);
    if (interaction.isAnySelectMenu()) Component.onComponent(interaction);
    if (interaction.isModalSubmit()) Modal.onModal(interaction);
  },
});




