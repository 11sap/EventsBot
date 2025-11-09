import { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';
import { IEvent } from '../models/Event';
import { ICreatedEvent } from '../models/CreatedEvents';
import { IEventer } from '../models/Eventer';


export default {
  addEvent: async (): Promise<ModalBuilder> => {
    const modal = new ModalBuilder()
      .setCustomId(`panel/addSubmit`)
      .setTitle(`> Добавление ивента`);
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventName`)
          .setLabel('Название')
          .setMaxLength(20)
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventDescription`)
          .setLabel('Описание')
          .setStyle(TextInputStyle.Paragraph),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`announceImage`)
          .setLabel('Ссылка на обложку')
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventPoints`)
          .setLabel('Кол-во поинтов в минуту')
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventAward`)
          .setLabel('Кол-во монет в минуту')
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
  selectEvent: async (): Promise<ModalBuilder> => {
    const modal = new ModalBuilder()
      .setCustomId(`panel/selectSubmit`)
      .setTitle(`> Выбор ивента`);
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`id`)
          .setLabel('Номер ивента')
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
  orderSelect: async () => {
    const modal = new ModalBuilder()
      .setCustomId(`order/selectEvent`)
      .setTitle(`> Выбор ивента`);
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`id`)
          .setLabel('Номер ивента')
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
  editEvent: async (
    event: IEvent,
  ): Promise<ModalBuilder> => {
    const modal = new ModalBuilder()
      .setCustomId(`panel/editSubmit/${ event._id }`)
      .setTitle(`> Редактирование ивента`);
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventName`)
          .setLabel('Название')
          .setMaxLength(20)
          .setValue(event.eventName)
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventDescription`)
          .setLabel('Описание')
          .setValue(event.eventDescription)
          .setStyle(TextInputStyle.Paragraph),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`announceImage`)
          .setLabel('Ссылка на обложку')
          .setValue(event.announceImage)
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventPoints`)
          .setLabel('Кол-во поинтов в минуту')
          .setValue(`${ event.eventPoints }`)
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`eventAward`)
          .setLabel('Кол-во монет в минуту')
          .setValue(`${ event.eventAward }`)
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
  editLimit: async (
    event: IEvent,
  ): Promise<ModalBuilder> => {
    const modal = new ModalBuilder()
      .setCustomId(`panel/limitsSubmit/${ event._id }`)
      .setTitle(`> Лимиты для запуска`);
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`minUsers`)
          .setLabel('Минимум участников')
          .setMaxLength(2)
          .setValue(`${ event.minUsers }`)
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`maxUsers`)
          .setLabel('Максимум участников')
          .setMaxLength(2)
          .setValue(`${ event.maxUsers }`)
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
  userLimit: (
    activeEvent: ICreatedEvent,
  ): ModalBuilder => {
    const modal = new ModalBuilder()
      .setCustomId(`manage/slots/${ activeEvent._id }`)
      .setTitle(`> Управление лимитом`);
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`limit`)
          .setLabel('Максимум пользователей')
          .setMaxLength(2)
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
  usersEdit: (
    activeEvent: ICreatedEvent,
  ): ModalBuilder => {
    const modal = new ModalBuilder()
      .setCustomId(`manage/statsEdit/${ activeEvent._id }`)
      .setTitle(`> Управление списком победителей`);
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`id`)
          .setLabel('№ пользователя')
          .setPlaceholder(`1, 2, 3...`)
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
  eventerEdit: async (
    eventer: IEventer,
    type: string,
  ): Promise<ModalBuilder> => {
    const modal = new ModalBuilder()
      .setCustomId(`eventer/editSubmit/${ eventer._id }/${type}`)
      .setTitle(`> Изменение статистики`);
    
    const events = type === 'current' ? eventer.curEventsHeld : type === 'last' ? eventer.oldEventsHeld : eventer.eventsHeld;
    const points = type === 'current' ? eventer.curPoints : type === 'last' ? eventer.oldPoints : eventer.points;
    
    const rows = [
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`events`)
          .setLabel('Кол-во ивентов')
          .setValue(`${ events }`)
          .setStyle(TextInputStyle.Short),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId(`points`)
          .setLabel('Кол-во поинтов')
          .setValue(`${ points }`)
          .setStyle(TextInputStyle.Short),
      ),
    ];
    
    return modal.addComponents(rows);
  },
  
};