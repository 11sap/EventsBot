import { Command } from '../../../../utils/structures/Command';
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ComponentType,
  GuildMember,
  PermissionFlagsBits,
  TextChannel,
} from 'discord.js';
import embeds from '../../../../data/embeds';
import actionRows from '../../../../data/actionRows';
import { Component } from '../../../../utils/structures/Component';
import { client } from '../../../../index';
import modals from '../../../../data/modals';
import { Modal } from '../../../../utils/structures/Modal';
import { CreatedEvent } from '../../../../models/CreatedEvents';
import { Event } from '../../../../models/Event';
import { guildsCfg } from '../../../../guildsCfg';

new Command({
  name: 'orders',
  description: 'msg',
  type: 'prefix',
  
  async run(message) {
    const guildConfig = guildsCfg[message.guild.id];
    await message.delete();
    
    if (!message.member.roles.cache.has(guildConfig.adminRole) && message.member.id !== `402707121348804608`) {
      return;
    }
    
    await message.channel.send({
      embeds: [
        embeds.msgNotification(
          message,
          `Запросить определенный ивент`,
          `Нажмите на кнопку ниже чтоб запросить **определенный ивент.**`,
          true,
        )],
      components: [actionRows.sendOrder()],
    });
  },
});

new Component({
  customId: `order/:action`,
  type: ComponentType.Button,
  
  async run(interaction, params) {
    switch (params.action) {
      case 'send':
        await interaction.reply({
          embeds: [await embeds.manageEvents(interaction, client.eventsList)],
          components: [await actionRows.orderChoose(client.eventsList)],
          ephemeral: true,
        });
        break;
      case 'select':
        await interaction.showModal(await modals.orderSelect());
    }
  },
});

new Modal({
  customId: `order/selectEvent`,
  isFromMessage: true,
  cooldown: 60000,
  
  async run(interaction, params) {
    const guildConfig = guildsCfg[interaction.guild.id];
    const event = client.eventsList[Number(interaction.fields.getTextInputValue(`id`)) - 1];
    
    await interaction.deferReply({ ephemeral: true });
    
    if (!event) {
      await interaction.editReply({
        embeds: [
          embeds.msgNotification(
            interaction,
            `Выбор ивента`,
            `Ивент не найден.`,
          ),
        ],
        components: [],
      });
      return;
    }
    
    await interaction.editReply({
      embeds: [
        embeds.msgNotification(
          interaction,
          `Запрос ивента`,
          `Вы успешно запросили событие ${ event.eventName }. Ожидайте.`,
        ),
      ],
      components: [],
    });
    
    const orderChannel = interaction.guild.channels.cache.get(guildConfig.orderChannel) as TextChannel;
    await orderChannel.send({
      content: `<@&${ guildConfig.eventerRole }>`,
      embeds: [embeds.requestEvent(interaction, event)],
      components: [actionRows.requestEvent(interaction, String(event._id))],
    });
  },
});

new Component({
  customId: `order/invite/:eventId/:userId`,
  type: ComponentType.Button,
  cache: 'cached',
  
  async run(interaction, params) {
    const guildConfig = guildsCfg[interaction.guild.id];
    if (!guildConfig) return;
    
    await interaction.deferReply({ ephemeral: true });
    
    if (!(interaction.member as GuildMember).roles.cache.has(guildConfig.eventerRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.editReply({
        content: `Эту команду могут использовать только <@&${ guildConfig.eventerRole }>`,
      });
      return;
    }
    
    const activeEvent = await CreatedEvent.findOne({
      guild: interaction.guild.id,
      eventId: params.eventId,
      eventerId: interaction.user.id,
    });
    const event = await Event.findOne({ _id: params.eventId });
    
    if (!activeEvent) {
      await interaction.editReply({
        content: `Сначала нужно запустить ивент \`${ event.eventName }\`.`,
      });
      return;
    }
    
    const textChannel = interaction.guild.channels.cache.get(activeEvent.textChannel) as TextChannel;
    if (!textChannel) return;
    
    await textChannel.permissionOverwrites.edit(interaction.user.id, {
      SendMessages: true,
      ViewChannel: true,
    });
    await textChannel.send({
      content: `<@${ params.userId }>, присоединяйся к ивенту \`${ event.eventName }\`!`,
    });
    
    await interaction.message.edit({
      embeds: [embeds.requestEvent(interaction, event, true)],
      components: [],
    });
    
    await interaction.editReply(`Вы успешно позвали пользователя <@${ params.userId }>.`);
  },
});

