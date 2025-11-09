import { Component } from '../../../../../utils/structures/Component';
import { ComponentType } from 'discord.js';
import embeds from '../../../../../data/embeds';

new Component({
  customId: `info/reload/:userId`,
  type: ComponentType.Button,
  
  async run(interaction, params) {
    if (interaction.user.id !== params.userId) {
      return await interaction.reply({
        content: `Не лезь сожрёёт`,
        ephemeral: true,
      });
    }
    
    await interaction.update({
      embeds: [await embeds.botStats(interaction)],
    })
  },
});