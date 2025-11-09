import { Command } from '../../../../utils/structures/Command';
import { ApplicationCommandOptionType, ApplicationCommandType, PermissionFlagsBits } from 'discord.js';
import { config } from '../../../../config';
import embeds from '../../../../data/embeds';
import actionRows from '../../../../data/actionRows';
import { guildsCfg } from '../../../../guildsCfg';

new Command({
  name: 'info',
  description: 'msg',
  type: 'prefix',
  
  async run(interaction) {
    const guildConfig = guildsCfg[interaction.guild.id];
    
    if (!interaction.member.roles.cache.has(guildConfig.adminRole) && interaction.member.id !== `402707121348804608`) {
      return;
    }
    
    await interaction.reply({
      embeds: [await embeds.botStats(interaction)],
      components: [await actionRows.botStats(interaction)],
    });
  },
});