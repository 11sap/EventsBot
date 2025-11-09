import { Component } from '../../../../utils/structures/Component';
import { ComponentType, EmbedBuilder, GuildMember } from 'discord.js';
import { guildsCfg } from '../../../../guildsCfg';

new Component({
  customId: `roleSelect/:n`,
  type: ComponentType.StringSelect,
  cache: 'cached',
  async run(interaction, params) {
    const guildCfg = guildsCfg[interaction.guild.id];
    const value = guildCfg.notifyRoles[interaction.values[0]];
    const embed = new EmbedBuilder()
      .setTitle(`Выбор роли оповещения`)
      .setThumbnail((interaction.member as GuildMember).avatarURL())
      .setColor(`#fd394d`);
    
    if (interaction.member.roles.cache.has(value)) {
      await interaction.member.roles.remove(value);
      embed.setDescription(`${ interaction.user.toString() }, вам убрана роль <@&${ value }>\n`);
    } else {
      await interaction.member.roles.add(value);
      embed.setDescription(`${ interaction.user.toString() }, вам выдана роль <@&${ value }>\n`);
    }
    
    await interaction.update({}).catch(() => {
    });
    await interaction.followUp({
      embeds: [embed],
      ephemeral: true,
    }).catch(()=>{});
  },
});