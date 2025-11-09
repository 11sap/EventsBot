import {
  BaseInteraction,
  ColorResolvable,
  EmbedBuilder,
  EmbedFooterOptions,
  Guild,
  GuildMember,
  Message,
  version as djsVer,
} from 'discord.js';
import { IEvent } from '../models/Event';
import { isValidURL } from '../utils/utils';
import { Eventer, IEventer } from '../models/Eventer';
import { ICreatedEvent } from '../models/CreatedEvents';
import * as os from 'os';
import { client } from '../index';

export default {
  msgNotification: (
    interaction: any,
    name: string,
    text: string,
    offThumb?: boolean,
    footer?: EmbedFooterOptions,
  ) => {
    const embed = new EmbedBuilder();
    
    embed.setTitle(name);
    embed.setDescription(`${ text }`);
    
    embed.setColor('#232429' as ColorResolvable);
    embed.setImage(`https://i.imgur.com/KKl3dDn.png`);
    
    if (!offThumb) {
      embed.setThumbnail(interaction.member.displayAvatarURL());
    }
    
    if (footer) {
      embed.setFooter(footer);
    }
    
    return embed;
  },
  
  botStats: async (
    interaction: BaseInteraction | Message,
  ) => {
    const usagePercent = (
      (process.memoryUsage().heapUsed / os.totalmem()) *
      100
    ).toFixed(2);
    const guildsCount = interaction.client.guilds.cache.size;
    const membersCount = Array.from(interaction.client.guilds.cache.values()).reduce(
      (total: number, guild: Guild) => total + guild.memberCount, 0) as number;
    
    const uptime = Math.floor((Date.now() - process.uptime() * 1000) / 1000);
    
    const embed = new EmbedBuilder();
    embed.setTitle(` `);
    embed.setDescription(`\`\`\`ㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤ   Info\`\`\``);
    embed.addFields(
      {
        name: ` `,
        value:
          `>>> ・Ping: ${ Math.round(interaction.client.ws.ping) }\n` +
          `・Platform: ${ process.platform }\n` +
          `・Bot version: 1.1.5\n`,
        inline: true,
      },
      {
        name: ` `,
        value:
          `>>> ・Memory usage: ${ usagePercent }%\n` +
          `・Uptime: <t:${ uptime }:R>\n` +
          `・Launched on: *djs@${ djsVer }*\n`,
        inline: true,
      },
    );
    
    embed.setColor('#232429' as ColorResolvable);
    embed.setImage(`https://i.imgur.com/KKl3dDn.png`);
    embed.setFooter({ text: `.${ client.user.username }`, iconURL: client.user.avatarURL() });
    embed.setTimestamp();
    
    return embed;
  },
  
  manageEvents: async (
    interaction: BaseInteraction,
    events: IEvent[],
  ) => {
    const embed = new EmbedBuilder();
    embed.setTitle(`Список ивентов`);
    embed.setColor('#232429' as ColorResolvable);
    embed.setImage(`https://i.imgur.com/KKl3dDn.png`);
    
    var desc = `>>> `;
    if (events.length >= 1) {
      for (const [n, event] of Object.entries(events)) {
        desc += `**${ Number(n) + 1 }.** ${ event.eventName }\n`;
      }
    } else {
      desc += `События отсутствуют.`;
    }
    
    embed.setDescription(`${ desc }`);
    return embed;
  },
  
  requestEvent: (
    interaction: BaseInteraction,
    event: IEvent,
    invited?: boolean,
  ) => {
    const embed = new EmbedBuilder()
      .setTitle(`Новый запрос ивента`)
      .setDescription(
        `Название: ${ event.eventName }\n` +
        `Запросивший: @${ interaction.user.username } (${ interaction.user.toString() })`,
      )
      .setThumbnail(interaction.user.avatarURL())
      .setTimestamp();
    
    if (isValidURL(event.announceImage)) {
      embed.setImage(event.announceImage);
    }
    if (invited) {
      embed.setFooter({ iconURL: interaction.user.avatarURL(), text: `・Позвал ${ interaction.user.username }` });
    }
    
    return embed;
  },
  
  eventManage: (
    event: IEvent,
  ) => {
    return new EmbedBuilder()
      .setTitle(` `)
      .setDescription(`\`\`\`ㅤㅤㅤㅤㅤㅤㅤㅤㅤУправление ивентом\`\`\`\n`)
      .setFields(
        {
          name: `\u200b`,
          value: `<:l1:1268553584027369482>/<:l2:1268553585357230081>\n Открыть/Закрыть войс`,
          inline: true,
        },
        { name: `\u200b`, value: `<:r1:1268553588330856521>\n Список активных`, inline: true },
        {
          name: `\u200b`,
          value: `<:a2:1268553580269539371>/<:a_:1268553578482765825>\n Вкл/Выкл автомут`,
          inline: true,
        },
      )
      .setColor('#232429' as ColorResolvable)
      .setImage(`https://i.imgur.com/KKl3dDn.png`);
  },
  
  manageEvent: (
    event: IEvent,
  ) => {
    const embed = new EmbedBuilder()
      .setTitle(`Ивент — ${ event.eventName }`)
      .setDescription(`\`\`\`${ event.eventDescription }\`\`\``)
      .addFields(
        { name: `Минимум людей`, value: `\`\`\`${ event.minUsers }\`\`\``, inline: true },
        { name: `Максимум людей`, value: `\`\`\`${ event.maxUsers }\`\`\``, inline: true },
        { name: `\u200b`, value: `\u200b`, inline: true },
        { name: `\u200b`, value: `\u200b`, inline: true },
        { name: `Поинтов в минуту`, value: `\`\`\`${ event.eventPoints }\`\`\``, inline: true },
        { name: `Награда в минуту`, value: `\`\`\`${ event.eventAward }\`\`\``, inline: true },
      )
      .setColor('#232429' as ColorResolvable);
    
    if (isValidURL(event.announceImage)) {
      embed.setImage(event.announceImage);
    }
    
    return embed;
  },
  
  eventerProfile: async (
    interaction: BaseInteraction,
    member: GuildMember,
    type: string,
  ) => {
    const eventer = await Eventer.findOneAndUpdate(
      { guild: interaction.guild.id, user: member.user.id },
      {},
      { upsert: true, new: true },
    );
    
    let events: number;
    let points: number;
    switch (type) {
      case 'all':
        events = eventer.eventsHeld;
        points = eventer.points;
        break;
      case 'last':
        events = eventer.oldEventsHeld;
        points = eventer.oldPoints;
        break;
      case 'current':
        events = eventer.curEventsHeld;
        points = eventer.curPoints;
        break;
    }
    
    return new EmbedBuilder()
      .setTitle(`Профиль инвентёра — ${ member.user.username }`)
      .addFields(
        { name: `> Проведено ивентов`, value: `\`\`\`${ events }\`\`\``, inline: true },
        { name: `> Поинтов`, value: `\`\`\`${ points.toFixed(1) }\`\`\``, inline: true },
      )
      .setThumbnail(member.displayAvatarURL())
      .setImage(`https://i.imgur.com/KKl3dDn.png`)
      .setColor('#232429' as ColorResolvable);
  },
  
  eventerTop: async (
    interaction: BaseInteraction,
    type: string,
  ) => {
    let eventers: IEventer[];
    
    switch (type) {
      case 'all':
        eventers = await Eventer.find({ guild: interaction.guild.id, hidden: false }).sort({ points: -1 });
        break;
      case 'current':
        eventers = await Eventer.find({ guild: interaction.guild.id, hidden: false }).sort({ curPoints: -1 });
        break;
      case 'last':
        eventers = await Eventer.find({ guild: interaction.guild.id, hidden: false }).sort({ oldPoints: -1 });
        break;
    }
    
    var desc = `>>> `;
    if (eventers.length >= 1) {
      for (const [n, eventer] of Object.entries(eventers)) {
        let points = type === 'all' ? eventer.points : type === 'current' ? eventer.curPoints : eventer.oldPoints;
        let eventsHeld = type === 'all' ? eventer.eventsHeld : type === 'current' ? eventer.curEventsHeld : eventer.oldEventsHeld;
        desc += `**${ Number(n) + 1 }.** <@${ eventer.user }> — **${ points.toFixed(1) }** поинтов за **${ eventsHeld }** ивентов\n`;
      }
    } else {
      desc += `⊹ ࣪ ﹏𓊝﹏𓂁﹏⊹ ࣪ ˖`;
    }
    
    return new EmbedBuilder()
      .setTitle(`Лучшие ивентеры`)
      .setDescription(desc)
      //.setThumbnail((interaction.member as GuildMember).displayAvatarURL())
      //.setImage(`https://i.imgur.com/KKl3dDn.png`)
      .setColor('#232429' as ColorResolvable);
  },
  
  eventStats: (
    event: IEvent,
    activeEvent: ICreatedEvent,
  ) => {
    const embed = new EmbedBuilder();
    
    embed.setTitle(` `);
    embed.setDescription(`\`\`\`ㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤСтатистика\`\`\``);
    embed.setFields(
      { name: `Поинтов`, value: `\`\`\`${ activeEvent.points.toFixed(1) }\`\`\``, inline: true },
      {
        name: `${ activeEvent.isActive ? '🟢' : '🔴' } Активность`,
        value: `\`\`\`${ activeEvent.activeTime } м.\`\`\``,
        inline: true,
      },
      { name: `Посетителей`, value: `\`\`\`${ activeEvent.activityStats.size }\`\`\``, inline: true },
      {
        name: `\u200b`,
        value: `<#${ activeEvent.voiceChannel }>\n\u200b`,
        inline: true,
      },
      {
        name: `\u200b`,
        value: `<@${ activeEvent.eventerId }>\n\u200b`,
        inline: true,
      },
      {
        name: `\u200b`,
        value: `<t:${ Math.floor(new Date(activeEvent.createdAt).getTime() / 1000) }:R>\n\u200b`,
        inline: true,
      },
      { name: `Минимум людей`, value: `\`\`\`${ event.minUsers }\`\`\``, inline: true },
      { name: `Поинтов в минуту`, value: `\`\`\`${ event.eventPoints }\`\`\``, inline: true },
      { name: `Награда в минуту`, value: `\`\`\`${ event.eventAward }\`\`\``, inline: true },
    );
    
    embed.setColor('#232429' as ColorResolvable);
    embed.setImage(`https://i.imgur.com/KKl3dDn.png`);
    
    return embed;
  },
  
  announceEmbed: (
    event: IEvent,
    activeEvent: ICreatedEvent,
  ) => {
    const embed = new EmbedBuilder();
    
    embed.setTitle(` ∙ Запущен ивент — ${ event.eventName }`);
    embed.setDescription(
      `**Описание**:\n \`\`\`${ event.eventDescription }\`\`\``,
    );
    embed.setFields(
      { name: `> Ведущий`, value: `<@${ activeEvent.eventerId }>`, inline: true },
      { name: `> Канал проведения`, value: `<#${ activeEvent.voiceChannel }>`, inline: true },
    );
    
    embed.setColor('#232429' as ColorResolvable);
    embed.setImage(event.announceImage);
    
    return embed;
  },
  
  justImage: (
    event: IEvent,
  ) => {
    const embed = new EmbedBuilder();
    embed.setTitle(` `);
    embed.setDescription(` `);
    embed.setColor('#232429' as ColorResolvable);
    
    if (isValidURL(event.announceImage)) {
      embed.setImage(event.announceImage);
    }
    return embed;
  },
  
  eventReport: (
    event: IEvent,
    activeEvent: ICreatedEvent,
  ) => {
    const embed = new EmbedBuilder();
    embed.setTitle(` `);
    embed.setFields(
      { name: `> Ивент`, value: `\`\`\`${ event.eventName }\`\`\``, inline: false },
      { name: `> Ивентёр`, value: `<@${ activeEvent.eventerId }>`, inline: true },
      {
        name: `> Поинтов`,
        value: `\`\`\`${ activeEvent.activeTime > 10 ? activeEvent.points.toFixed(1) : 0 }\`\`\``,
        inline: true,
      },
      { name: `> Посетителей`, value: `\`\`\`${ activeEvent.activityStats.size }\`\`\``, inline: true },
      { name: `> Активность`, value: `\`\`\`${ activeEvent.activeTime } м.\`\`\``, inline: true },
      {
        name: `> Ожидание`,
        value: `\`\`\`${ Math.ceil((new Date().getTime() - new Date(activeEvent.createdAt).getTime()) / (1000 * 60)) - activeEvent.activeTime } м.\`\`\``,
        inline: true,
      },
      {
        name: `> Монет`,
        value: `\`\`\`${
          (Array.from(activeEvent.activityStats.values()).reduce((s, v) => s + v, 0)) -
          (Array.from(activeEvent.denyActivityStat.values()).reduce((s, v) => s + v, 0)) * event.eventAward
        }\`\`\``,
        inline: true,
      },
    );
    embed.setColor('#232429' as ColorResolvable);
    embed.setImage(`https://i.imgur.com/KKl3dDn.png`);
    embed.setTimestamp();
    
    return embed;
  },
  
  eventPlayers: (
    event: IEvent,
    activeEvent: ICreatedEvent,
  ) => {
    const data = new Map(
      Array.from(activeEvent.activityStats.entries()).sort((a, b) => b[1] - a[1]),
    );
    
    const embed = new EmbedBuilder();
    embed.setTitle(` `);
    if (data.size > 0) {
      let desc = ``;
      let index = 1;
      for (const [id, time] of data) {
        if (time < 5) continue;
        if (activeEvent.denyActivityStat.has(id)) {
          desc += `<:1_:1268537205513523251> ${ index }. <@${ id }> — \`${ time } м.\` | \`${ time * event.eventAward } 🪙\`\n`;
        } else {
          if (activeEvent.errUsers.has(id)) {
            desc += `<:err:1268945785957908491> ${ index }. <@${ id }> — \`${ time } м.\` | \`${ time * event.eventAward } 🪙\`\n`;
          } else {
            desc += `<:2_:1268536890429149194> ${ index }. <@${ id }> — \`${ time } м.\` | \`${ time * event.eventAward } 🪙\`\n`;
          }
        }
        index++;
      }
      embed.setDescription(desc || ` `);
    } else {
      embed.setDescription(` `);
    }
    
    embed.setColor('#232429' as ColorResolvable);
    embed.setImage(`https://i.imgur.com/KKl3dDn.png`);
    return embed;
  },
};

