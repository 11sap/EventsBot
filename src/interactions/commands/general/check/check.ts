import { Command } from '../../../../utils/structures/Command';
import { client } from '../../../../index';
import { guildsCfg } from '../../../../guildsCfg';
import { EmbedBuilder } from 'discord.js';

new Command({
  name: 'check',
  description: 'msg',
  type: 'prefix',
  cooldown: 10_000,
  
  async run(message, params) {
    const guildConfig = guildsCfg[message.guild.id];
    if (
      !message.member.roles.cache.has(guildConfig.masterRole) &&
      !message.member.roles.cache.has(guildConfig.curatorRole) &&
      !message.member.roles.cache.has(guildConfig.adminRole) &&
      !message.member.roles.cache.has(guildConfig.hidden2) &&
      !message.member.roles.cache.has(guildConfig.hidden3) &&
      !message.member.roles.cache.has(guildConfig.hidden4)
    ) {
      return;
    }
    
    // const member = await message.guild.members.fetch(params[0]).catch(() => {
    // });
    // if (!member) {
    //   await message.react(`❌`);
    //   return;
    // }
    
    await message.react(`⏳`);
    const embed = await client.checker.check(message.mentions.users.size > 0 ? message.mentions.users.first().id : params[0]).catch(async (err) => {
      const embed = new EmbedBuilder()
        .setTitle(`💀 Error`)
        .setDescription(err.data.message);
      
      await message.reply({
        embeds: [embed],
      });
      return;
    });
    
    if (!embed) {
      const embed = new EmbedBuilder()
        .setTitle(` `)
        .setDescription(`Нет информации о других серверах.`);
      
      await message.reply({
        embeds: [embed],
      });
      return;
    }
    
    await message.reactions.removeAll();
    await message.react(`✅`);
    
    await message.reply({
      embeds: [embed],
    });
  },
});