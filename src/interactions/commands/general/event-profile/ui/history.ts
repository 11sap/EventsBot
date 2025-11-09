import { Component } from '../../../../../utils/structures/Component';
import { ComponentType, EmbedBuilder, GuildMember } from 'discord.js';
import { guildsCfg } from '../../../../../guildsCfg';
import embeds from '../../../../../data/embeds';
import actionRows from '../../../../../data/actionRows';
import { CreatedEvent } from '../../../../../models/CreatedEvents';
import { client } from '../../../../../index';

new Component({
  customId: `history/:type/:userId/:memberId/:pageNow/:pageMax`,
  type: ComponentType.Button,
  
  async run(interaction, params) {
    const guildConfig = guildsCfg[interaction.guild.id];
    const member = interaction.guild.members.cache.get(`${ params.memberId }`);
    
    if (interaction.user.id !== params.userId && member.id !== `402707121348804608`) {
      await interaction.reply({
        content: `👻`,
        ephemeral: true,
      });
      return;
    }
    
    const events = await CreatedEvent.find({
      guild: interaction.guild.id,
      eventerId: params.memberId,
    }).sort({ createdAt: -1 });
    
    const pageMax = Math.ceil(events.length / 10);
    const embed = new EmbedBuilder()
      .setTitle(`История ивентов`)
      .setFooter({
        text: `[${ Number(params.pageNow) + 1 }/${ pageMax }]`,
        iconURL: client.user.avatarURL(),
      });
    
    let desc = `\`     date         |   name       | score |  points  \`\n`;
    for (let i = params.pageNow * 10; i < 10; i++) {
      if (events.length - 1 < i) {
        //
      } else if (events.length <= 0) {
        desc += `Тут пусто`;
      } else {
        const date = new Date(events[i].createdAt);
        const day = String(date.getUTCDate()).padStart(2, '0');
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const year = String(date.getUTCFullYear()).slice(-2);
        const hours = String(date.getUTCHours()).padStart(2, '0');
        const minutes = String(date.getUTCMinutes()).padStart(2, '0');
        const formattedDate = `${ day }.${ month }.${ year } ${ hours }:${ minutes }`;
        const name = client.eventsList.find((e) => String(e._id) == String(events[i].eventId)).eventName;
        // `${date.padEnd(18)}| ${name.padEnd(12)}| ${score.padEnd(6)}| ${String(points).padStart(7)}`
        desc += `\`${ formattedDate.padEnd(18) }| ${ name.padEnd(12) }| ${ String(events[i].activeTime) + `м.`.padEnd(6) }| ${ String(events[i].points).padStart(7) }\`\n`;
      }
    }
    
    embed.setDescription(desc);
    console.log(desc, params.type);
    switch (params.type) {
      case 'first':
        await interaction.update({
          embeds: [embed],
          components: [actionRows.historyBtns(interaction, member, 0, pageMax)],
        });
        break;
      case 'left':
        await interaction.update({
          embeds: [embed],
          components: [actionRows.historyBtns(interaction, member, params.pageNow - 1, pageMax)],
        });
        break;
      case 'right':
        await interaction.update({
          embeds: [embed],
          components: [actionRows.historyBtns(interaction, member, params.pageNow + 1, pageMax)],
        });
        break;
      case 'back':
        const isAdmin = (interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) || interaction.user.id === `402707121348804608`;
        await interaction.update({
          embeds: [await embeds.eventerProfile(interaction, member, 'current')],
          components: actionRows.profileButtons(interaction, member, false, true, false, isAdmin),
        });
        break;
    }
  },
});