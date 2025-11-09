import { Command } from '../../../../utils/structures/Command';
import { ApplicationCommandOptionType, ApplicationCommandType, GuildMember, PermissionFlagsBits } from 'discord.js';
import embeds from '../../../../data/embeds';
import { guildsCfg } from '../../../../guildsCfg';
import actionRows from '../../../../data/actionRows';
import { Eventer } from '../../../../models/Eventer';

new Command({
  name: 'event-top',
  description: 'Топ ивентёров',
  type: ApplicationCommandType.ChatInput,
  
  async run(interaction) {
    const member = interaction.member as GuildMember;
    const guildConfig = guildsCfg[interaction.guild.id];
    
    if (!member.roles.cache.has(guildConfig.eventerRole) && member.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Эту команду могут использовать только <@&${ guildConfig.eventerRole }>`,
        ephemeral: true,
      });
      return;
    }
    
    await interaction.deferReply();
    const eventers = await Eventer.find({ guild: interaction.guild.id });
    for (const eventer of eventers) {
      const eventerMember = await interaction.guild.members.fetch(eventer.user).catch(() => {
      });
      
      if (!eventerMember) {
        await eventer.deleteOne();
        continue;
      }
      
      if (!eventerMember.roles.cache.has(guildConfig.eventerRole)) {
        await Eventer.findOneAndUpdate(
          { _id: eventer._id },
          { $set: { hidden: true } },
          { upsert: true },
        );
      } else if (eventerMember.roles.cache.has(guildConfig.eventerRole)) {
        await Eventer.findOneAndUpdate(
          { _id: eventer._id },
          { $set: { hidden: false } },
          { upsert: true },
        );
      }
    }
    
    await interaction.editReply({
      embeds: [await embeds.eventerTop(interaction, 'current')],
      components: [actionRows.selectTopType(interaction, false, true, false)],
    });
  },
});