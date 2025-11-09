import { Component } from '../../../../../utils/structures/Component';
import { ComponentType } from 'discord.js';
import modals from '../../../../../data/modals';
import embeds from '../../../../../data/embeds';
import { client } from '../../../../../index';
import actionRows from '../../../../../data/actionRows';
import { Event } from '../../../../../models/Event';
import { guildsCfg } from '../../../../../guildsCfg';


new Component({
  customId: `panel/:action`,
  type: ComponentType.Button,
  cache: 'cached',
  async run(interaction, params) {
    const guildConfig = guildsCfg[interaction.guild.id];
    
    if (!interaction.member.roles.cache.has(guildConfig.adminRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Эту команду могут использовать только <@&${ guildConfig.curatorRole }>, <@&${ guildConfig.adminRole }>`,
        ephemeral: true,
      });
      return;
    }
    
    switch (params.action) {
      case 'select':
        await interaction.showModal(await modals.selectEvent());
        break;
      case 'add':
        await interaction.showModal(await modals.addEvent());
        break;
      case 'refresh':
        client.eventsList = await Event.find({}).sort({ createdAt: 1 });
        await interaction.update({
          embeds: [await embeds.manageEvents(interaction, client.eventsList)],
          components: [await actionRows.selectEvent(interaction, client.eventsList)],
        });
        break;
    }
  },
});

new Component({
  customId: `backToSelect/:userId`,
  type: ComponentType.Button,
  
  async run(interaction, params) {
    if (params.userId !== interaction.user.id) {
      await interaction.reply({ content: `👻`, ephemeral: true });
      return;
    }
    
    await interaction.update({
      content: ``,
      embeds: [await embeds.manageEvents(interaction, client.eventsList)],
      components: [await actionRows.selectEvent(interaction, client.eventsList)],
    });
  },
});