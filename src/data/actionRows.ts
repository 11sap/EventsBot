import {
  ActionRowBuilder,
  BaseInteraction,
  ButtonBuilder,
  ButtonStyle,
  GuildMember,
  Message,
  PermissionsBitField,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  VoiceChannel,
} from 'discord.js';
import { IEvent } from '../models/Event';
import { ICreatedEvent } from '../models/CreatedEvents';

export default {
  acceptOrDecline: (
    acceptID: string,
    declineID: string,
  ): ActionRowBuilder<ButtonBuilder> => {
    const accept = new ButtonBuilder()
      .setCustomId(`${ acceptID }`)
      .setEmoji('<:yes:940731194897756180>')
      .setStyle(ButtonStyle.Success);
    
    const decline = new ButtonBuilder()
      .setCustomId(`${ declineID }`)
      .setEmoji('<:no:940731194864205865>')
      .setStyle(ButtonStyle.Danger);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(accept, decline);
  },
  
  sendOrder: (): ActionRowBuilder<ButtonBuilder> => {
    const order = new ButtonBuilder()
      .setCustomId(`order/send`)
      .setLabel(`Запросить ивент`)
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(order);
  },
  
  historyBtns: (
    interaction: BaseInteraction,
    member: GuildMember,
    pageNow: number,
    pageMax: number,
  ): ActionRowBuilder<ButtonBuilder> => {
    const left = new ButtonBuilder()
      .setCustomId(`history/left/${ interaction.user.id }/${ member.id }/${ pageNow - 1 }/${ pageMax }`)
      .setEmoji('<:left:1262068636244381748>')
      .setDisabled(pageNow - 1 < 0)
      .setStyle(ButtonStyle.Secondary);
    const right = new ButtonBuilder()
      .setCustomId(`history/right/${ interaction.user.id }/${ member.id }/${ pageNow + 1 }/${ pageMax }`)
      .setEmoji('<:right:1262068637863247962>')
      .setDisabled(pageNow + 1 > pageMax)
      .setStyle(ButtonStyle.Secondary);
    const back = new ButtonBuilder()
      .setCustomId(`history/back/${ interaction.user.id }/${ member.id }/${ pageNow + 1 }/${ pageMax }`)
      .setEmoji('<:back:1268555954564104253>')
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(left, back, right);
  },
  
  profileButtons: (
    interaction: BaseInteraction,
    member: GuildMember,
    first: boolean,
    second: boolean,
    third: boolean,
    isAdmin?: boolean,
  ): ActionRowBuilder<ButtonBuilder>[] => {
    const allTime = new ButtonBuilder()
      .setCustomId(`profile/all/${ interaction.user.id }/${ member.id }`)
      .setEmoji(`🏆`)
      .setDisabled(first)
      .setStyle(first ? ButtonStyle.Primary : ButtonStyle.Secondary);
    
    const currWeek = new ButtonBuilder()
      .setCustomId(`profile/current/${ interaction.user.id }/${ member.id }`)
      .setLabel(`Текущая неделя`)
      .setDisabled(second)
      .setStyle(second ? ButtonStyle.Primary : ButtonStyle.Secondary);
    
    const lastWeek = new ButtonBuilder()
      .setCustomId(`profile/last/${ interaction.user.id }/${ member.id }`)
      .setLabel(`Прошлая неделя`)
      .setDisabled(third)
      .setStyle(third ? ButtonStyle.Primary : ButtonStyle.Secondary);
    // history/:userId/:memberId/:pageNow/:pageMax
    const history = new ButtonBuilder()
      .setCustomId(`history/first/${ interaction.user.id }/${ member.id }/0/0`)
      .setEmoji(`🗒️`)
      .setStyle(ButtonStyle.Secondary);
    
    if (isAdmin) {
      const type = first ? `all` : second ? `current` : `last`;
      const edit = new ButtonBuilder()
        .setCustomId(`profile/${ type }/edit/${ interaction.user.id }/${ member.id }`)
        .setEmoji(`✏️`)
        .setStyle(ButtonStyle.Secondary);
      
      return [
        new ActionRowBuilder<ButtonBuilder>().addComponents(currWeek, allTime, lastWeek),
        new ActionRowBuilder<ButtonBuilder>().addComponents(history, edit),
      ];
    } else {
      return [
        new ActionRowBuilder<ButtonBuilder>().addComponents(currWeek, allTime, lastWeek),
        new ActionRowBuilder<ButtonBuilder>().addComponents(history),
      ];
    }
  },
  
  retryIssuance: (
    activeEventId: string,
  ) => {
    const reload = new ButtonBuilder()
      .setCustomId(`retryIssuance/${ activeEventId }`)
      .setEmoji(`<:reload:1221821772555616277>`)
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(reload);
  },
  
  selectTopType: (
    interaction: BaseInteraction,
    first: boolean,
    second: boolean,
    third: boolean,
  ) => {
    const select = new StringSelectMenuBuilder()
      .setCustomId(`selectTopType/${ interaction.user.id }`)
      .setOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel(`За всё время`)
          .setValue(`all`)
          .setDefault(first),
        new StringSelectMenuOptionBuilder()
          .setLabel(`За текущую неделю`)
          .setValue(`current`)
          .setDefault(second),
        new StringSelectMenuOptionBuilder()
          .setLabel(`За прошлую неделю`)
          .setValue(`last`)
          .setDefault(third),
      );
    
    return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select);
  },
  
  requestEvent: (
    interaction: BaseInteraction,
    eventId: string,
  ): ActionRowBuilder<ButtonBuilder> => {
    const order = new ButtonBuilder()
      .setCustomId(`order/invite/${ eventId }/${ interaction.user.id }`)
      .setLabel(`Позвать`)
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(order);
  },
  
  orderChoose: async (
    events: IEvent[],
  ): Promise<ActionRowBuilder<ButtonBuilder>> => {
    const chooseEvent = new ButtonBuilder()
      .setCustomId(`order/select`)
      .setLabel(`Выбрать`)
      .setDisabled(events.length < 1)
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(chooseEvent);
  },
  
  botStats: async (
    interaction: Message,
  ) => {
    const reload = new ButtonBuilder()
      .setCustomId(`info/reload/${ interaction.member.user.id }`)
      .setEmoji(`<:reload:1221821772555616277>`)
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(reload);
  },
  
  endEvent: (
    activeEvent: ICreatedEvent,
  ): ActionRowBuilder<ButtonBuilder> => {
    const accept = new ButtonBuilder()
      .setCustomId(`event/endYes/${ activeEvent._id }`)
      .setLabel('Закончить ивент')
      .setEmoji('<:o1:1268565685781659698>')
      .setStyle(ButtonStyle.Secondary);
    const edit = new ButtonBuilder()
      .setCustomId(`event/endEdit/${ activeEvent._id }`)
      .setEmoji('<:e1:1268564810975547413>')
      .setStyle(ButtonStyle.Secondary);
    const decline = new ButtonBuilder()
      .setCustomId(`event/endNo/${ activeEvent._id }`)
      .setEmoji('<:o2:1268565687333552139>')
      .setStyle(ButtonStyle.Secondary);
    
    if (activeEvent.activityStats.size < 1) {
      return new ActionRowBuilder<ButtonBuilder>().addComponents(accept, decline);
    } else {
      return new ActionRowBuilder<ButtonBuilder>().addComponents(accept, edit, decline);
    }
  },
  
  announceLink: (
    activeEvent: ICreatedEvent,
  ): ActionRowBuilder<ButtonBuilder> => {
    const link = new ButtonBuilder()
      .setURL(`https://discord.com/channels/${ activeEvent.guild }/${ activeEvent.voiceChannel }`)
      .setLabel(`Присоединиться`)
      .setStyle(ButtonStyle.Link);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(link);
  },
  
  selectEvent: async (
    interaction: BaseInteraction,
    events: IEvent[],
  ): Promise<ActionRowBuilder<ButtonBuilder>> => {
    const chooseEvent = new ButtonBuilder()
      .setCustomId(`panel/select`)
      .setLabel(`Выбрать`)
      .setDisabled(events.length < 1)
      .setStyle(ButtonStyle.Secondary);
    
    const addEvent = new ButtonBuilder()
      .setCustomId(`panel/add`)
      .setLabel(`Добавить`)
      .setStyle(ButtonStyle.Secondary);
    
    const refresh = new ButtonBuilder()
      .setCustomId(`panel/refresh`)
      .setEmoji(`<:reload:1221821772555616277>`)
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(chooseEvent, addEvent, refresh);
  },
  
  manageEvent: (
    interaction: BaseInteraction,
    event: IEvent,
  ): ActionRowBuilder<ButtonBuilder> => {
    const editEvent = new ButtonBuilder()
      .setCustomId(`panel/edit/${ interaction.user.id }/${ event._id }`)
      .setLabel(`Изменить`)
      .setStyle(ButtonStyle.Secondary);
    
    const editLimit = new ButtonBuilder()
      .setCustomId(`panel/editLimit/${ interaction.user.id }/${ event._id }`)
      .setLabel(`Лимиты`)
      .setStyle(ButtonStyle.Secondary);
    
    const removeEvent = new ButtonBuilder()
      .setCustomId(`panel/remove/${ interaction.user.id }/${ event._id }`)
      .setLabel(`Удалить`)
      .setStyle(ButtonStyle.Secondary);
    
    const back = new ButtonBuilder()
      .setCustomId(`backToSelect/${ interaction.user.id }`)
      .setEmoji('<:back:1268555954564104253>')
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(editEvent, editLimit, removeEvent, back);
  },
  
  backBtn: (
    backId: string,
  ): ActionRowBuilder<ButtonBuilder> => {
    const back = new ButtonBuilder()
      .setCustomId(`${ backId }`)
      .setEmoji('<:back:1268555954564104253>')
      .setStyle(ButtonStyle.Secondary);
    
    return new ActionRowBuilder<ButtonBuilder>().addComponents(back);
  },
  
  eventManage: (
    interaction: BaseInteraction,
    event: ICreatedEvent,
    vc: VoiceChannel,
  ): ActionRowBuilder<ButtonBuilder>[] => {
    const state = new ButtonBuilder()
      .setCustomId(`event/stateS/${ event._id }`)
      .setLabel(`ㅤНачатьㅤ`)
      .setEmoji(`<:s1:1268553590272688139>`)
      .setDisabled(event.isActive)
      .setStyle(ButtonStyle.Secondary);
    
    const statePause = new ButtonBuilder()
      .setCustomId(`event/stateP/${ event._id }`)
      .setLabel(`ㅤㅤПауза ㅤㅤ`)
      .setEmoji(`<:s2:1268553591698886656>`)
      .setDisabled(!event.isActive)
      .setStyle(ButtonStyle.Secondary);
    
    const lock = new ButtonBuilder()
      .setCustomId(`event/lock/${ event._id }`)
      .setEmoji(
        vc.permissionsFor(interaction.guild.id).has(PermissionsBitField.Flags.Connect) ?
          `<:l2:1268553585357230081>` : `<:l1:1268553584027369482>`,
      )
      .setStyle(ButtonStyle.Secondary);
    
    const autoMute = new ButtonBuilder()
      .setCustomId(`event/autoMute/${ event._id }`)
      .setEmoji(
        vc.permissionsFor(interaction.guild.id).has(PermissionsBitField.Flags.Speak) ?
          `<:a2:1268553580269539371>` : `<:a_:1268553578482765825>`,
      )
      .setStyle(ButtonStyle.Secondary);
    
    const slots = new ButtonBuilder()
      .setCustomId(`event/slots/${ event._id }`)
      .setLabel(`ㅤИзменить лимит`)
      .setEmoji(`<:lim:1268554955178905631>`)
      .setStyle(ButtonStyle.Secondary);
    const stats = new ButtonBuilder()
      .setCustomId(`event/stats/${ event._id }`)
      .setEmoji(`<:r1:1268553588330856521>`)
      .setStyle(ButtonStyle.Secondary);
    const ping = new ButtonBuilder()
      .setCustomId(`event/ping/${ event._id }`)
      .setLabel(`Оповестить о начале`)
      .setEmoji(`<:p1:1268553586959192094>`)
      .setStyle(ButtonStyle.Secondary);
    
    const schedule = new ButtonBuilder()
      .setCustomId(`event/schedule/${ event._id }`)
      .setLabel(event.scheduleId.length > 0 ? 'ㅤㅤЗакончить событиеㅤㅤ' : 'ㅤㅤㅤНачать событиеㅤㅤㅤ')
      .setEmoji(`<:c1:1268564809536766035>`)
      .setStyle(ButtonStyle.Secondary);
    
    const end = new ButtonBuilder()
      .setCustomId(`event/end/${ event._id }`)
      .setLabel('ㅤㅤЗакончить ивентㅤ')
      .setEmoji(`<:end:1268553582404178012>`)
      .setStyle(ButtonStyle.Secondary);
    
    return [
      new ActionRowBuilder<ButtonBuilder>().addComponents(state, lock, autoMute, statePause),
      new ActionRowBuilder<ButtonBuilder>().addComponents(slots, stats, ping),
      new ActionRowBuilder<ButtonBuilder>().addComponents(end, schedule),
    ];
  },
  
};
