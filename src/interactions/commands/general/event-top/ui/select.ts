import { Component } from '../../../../../utils/structures/Component';
import { ComponentType } from 'discord.js';
import embeds from '../../../../../data/embeds';
import actionRows from '../../../../../data/actionRows';


new Component({
  customId: `selectTopType/:userId`,
  type: ComponentType.StringSelect,
  
  async run(interaction, params) {
    if (interaction.user.id !== params.userId && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `👻`,
        ephemeral: true,
      });
      return;
    }
    
    switch (interaction.values[0]) {
      case 'all':
        await interaction.update({
          embeds: [await embeds.eventerTop(interaction, 'all')],
          components: [actionRows.selectTopType(interaction, true, false, false)],
        });
        break;
      case 'current':
        await interaction.update({
          embeds: [await embeds.eventerTop(interaction, 'current')],
          components: [actionRows.selectTopType(interaction, false, true, false)],
        });
        break;
      case 'last':
        await interaction.update({
          embeds: [await embeds.eventerTop(interaction, 'last')],
          components: [actionRows.selectTopType(interaction, false, false, true)],
        });
        break;
    }
  },
});