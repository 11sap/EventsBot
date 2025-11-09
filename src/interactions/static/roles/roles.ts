import { Command } from '../../../utils/structures/Command';
import { ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from 'discord.js';
import { guildsCfg } from '../../../guildsCfg';

new Command({
  name: 'roles',
  description: '---',
  type: 'prefix',
  async run(msg) {
    if (msg.member.id !== `402707121348804608`) return;
    const guildCfg = guildsCfg[msg.guild.id];
    
    const notifyRow = new ActionRowBuilder<StringSelectMenuBuilder>()
      .addComponents(
        new StringSelectMenuBuilder()
          .setCustomId(`roleSelect/1`)
          .setPlaceholder(`Серверные уведомления`)
          .addOptions(
            new StringSelectMenuOptionBuilder()
              .setLabel(`Уведомления о ивентах`)
              .setEmoji(`<:ivent:1271607510431699007>`)
              .setValue(`eventRole`),
            new StringSelectMenuOptionBuilder()
              .setLabel(`Уведомления о наборе в стафф`)
              .setEmoji(`<:nabor:1271607663133851780>`)
              .setValue(`staffRole`),
            new StringSelectMenuOptionBuilder()
              .setLabel(`Уведомления о просмотре фильмов`)
              .setEmoji(`<:films:1271607700479803432>`)
              .setValue(`filmsRole`),
          ),
      );
    
    const gamesRow = new ActionRowBuilder<StringSelectMenuBuilder>()
      .addComponents(
        new StringSelectMenuBuilder()
          .setCustomId(`roleSelect/2`)
          .setPlaceholder(`Игровые уведомления`)
          .addOptions(
            new StringSelectMenuOptionBuilder()
              .setLabel(`Dota 2`)
              .setEmoji(`<:dota:1271618169353801810>`)
              .setValue(`dotaRole`),
            new StringSelectMenuOptionBuilder()
              .setLabel(`Valorant`)
              .setEmoji(`<:valik:1271618193961521162>`)
              .setValue(`valRole`),
            new StringSelectMenuOptionBuilder()
              .setLabel(`Counter Strike`)
              .setEmoji(`<:cs2:1271618182620381337>`)
              .setValue(`csRole`),
            new StringSelectMenuOptionBuilder()
              .setLabel(`League of Legends`)
              .setEmoji(`<:lol:1271618204954787880>`)
              .setValue(`lolRole`),
          ),
      );
    
    await msg.channel.send({
      embeds: [
        {
          'color': 16595277,
          'image': {
            'url': 'https://images-ext-1.discordapp.net/external/mpvqkOJpAdVtIBFcn_xup6Tu8r6bEQm8xwPnfnpZj_Q/https/i.imgur.com/Y6GndUu.png?format=webp&quality=lossless',
          },
        },
        {
          'description': '<:zCurva_Dot:1199056369874120744> На нашем сервере вы можете поучаствовать в различных\n**игровых мероприятиях**. Получи интересующие тебя **роли** уведомлений, которые ты бы не хотел пропускать. \n\n<:zL_Dot:1199056365663035513> Для этого выбери роли из **списка ниже**.',
          'color': 16595277,
          'image': {
            'url': 'https://images-ext-1.discordapp.net/external/Kzna764mQZPkhlKRHgyIZrYjmpXv-y_rd30YNZd2l4M/https/i.imgur.com/cEUy197.png?format=webp&quality=lossless',
          },
        },
      ],
      components: [notifyRow, gamesRow],
    });
  },
});