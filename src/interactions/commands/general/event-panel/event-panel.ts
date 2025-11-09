import { Command } from '../../../../utils/structures/Command';
import { ApplicationCommandOptionType, ApplicationCommandType, GuildMember, PermissionFlagsBits } from 'discord.js';
import embeds from '../../../../data/embeds';
import actionRows from '../../../../data/actionRows';
import { Event } from '../../../../models/Event';
import { client } from '../../../../index';
import { guildsCfg } from '../../../../guildsCfg';

new Command({
  name: 'event-panel',
  description: 'Панель ивентов',
  type: ApplicationCommandType.ChatInput,
  
  async run(interaction) {
    client.eventsList = await Event.find({}).sort({ createdAt: 1 });
    const guildConfig = guildsCfg[interaction.guild.id];
    
    if (
      !((interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) &&
        (interaction.member as GuildMember).roles.cache.has(guildConfig.eventerRole)) &&
      (interaction.member as GuildMember).id !== `402707121348804608`
    ) {
      await interaction.reply({
        content: `Эту команду могут использовать только <@&${ guildConfig.adminRole }>`,
        ephemeral: true,
      });
      return;
    }
    
    await interaction.reply({
      embeds: [await embeds.manageEvents(interaction, client.eventsList)],
      components: [await actionRows.selectEvent(interaction, client.eventsList)],
    });
  },
});