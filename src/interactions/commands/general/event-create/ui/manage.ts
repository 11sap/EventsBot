import { Component } from '../../../../../utils/structures/Component';
import {
  ComponentType,
  GuildMember,
  GuildScheduledEventCreateOptions,
  GuildScheduledEventStatus,
  MessageEditOptions,
  PermissionsBitField,
  TextBasedChannel,
  TextChannel,
  ThreadChannel,
  VoiceBasedChannel,
  VoiceChannel,
} from 'discord.js';
import { CreatedEvent } from '../../../../../models/CreatedEvents';
import { Modal } from '../../../../../utils/structures/Modal';
import { guildsCfg } from '../../../../../guildsCfg';
import embeds from '../../../../../data/embeds';
import { Event } from '../../../../../models/Event';
import actionRows from '../../../../../data/actionRows';
import modals from '../../../../../data/modals';
import { Eventer } from '../../../../../models/Eventer';
import { config } from '../../../../../config';
import { client } from '../../../../../index';

new Component({
  customId: `event/:action/:eventId`,
  type: ComponentType.Button,
  
  async run(interaction, params) {
    const member = interaction.member as GuildMember;
    const guildConfig = guildsCfg[interaction.guild.id];
    if (!guildConfig) return;
    
    if (!member.roles.cache.has(guildConfig.eventerRole) && member.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Эту команду могут использовать только <@&${ guildConfig.eventerRole }>`,
        ephemeral: true,
      });
      return;
    }
    
    let activeEvent = await CreatedEvent.findOne({ _id: params.eventId });
    const event = await Event.findOne({ _id: activeEvent.eventId });
    
    if (activeEvent.eventerId !== interaction.user.id && !member.roles.cache.has(guildConfig.r4eventer) && !member.roles.cache.has(guildConfig.adminRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Это могут использовать только <@${ activeEvent.eventerId }>, <@&${ guildConfig.r4eventer }>, <@&${ guildConfig.adminRole }>`,
        ephemeral: true,
      });
      return;
    }
    
    if (!['stateS', 'stateP', 'slots', 'endEdit', 'end', 'endNo'].includes(params.action)) {
      await interaction.deferReply({ ephemeral: true });
    }
    
    let voiceChannel = await interaction.guild.channels.fetch(activeEvent.voiceChannel) as VoiceChannel;
    const textChannel = await interaction.guild.channels.fetch(activeEvent.textChannel) as TextChannel;
    const thread = await interaction.guild.channels.fetch(activeEvent.manageThread) as TextChannel;
    
    switch (params.action) {
      case 'stateS':
        if (!activeEvent.isActive) {
          if (voiceChannel.members.size < event.minUsers) {
            await interaction.reply({
              content: `Мало людей для начала ивента. Требуется ещё **${ event.minUsers - voiceChannel.members.size }**`,
              ephemeral: true,
            });
            return;
          }
          activeEvent = await CreatedEvent.findOneAndUpdate(
            { _id: params.eventId },
            { $set: { isActive: true } },
            { new: true },
          );
        }
        const manageThread = await interaction.guild.channels.fetch(activeEvent.manageThread) as ThreadChannel;
        await (await manageThread.messages.fetch(activeEvent.statMessage)).edit({
          embeds: [embeds.eventStats(event, activeEvent)],
        });
        
        await voiceChannel.setName(`💚・${ event.eventName }`);
        
        await interaction.update({
          embeds: [embeds.eventManage(event)],
          components: actionRows.eventManage(interaction, activeEvent, voiceChannel),
        });
        break;
      case 'stateP':
        activeEvent = await CreatedEvent.findOneAndUpdate(
          { _id: params.eventId },
          { $set: { isActive: false } },
          { new: true },
        );
        await voiceChannel.setName(`🧡・${ event.eventName }`);
        
        await (
          await (
            await interaction.guild.channels.fetch(activeEvent.manageThread) as ThreadChannel
          ).messages.fetch(activeEvent.statMessage)
        ).edit({ embeds: [embeds.eventStats(event, activeEvent)] });
        
        await interaction.update({
          embeds: [embeds.eventManage(event)],
          components: actionRows.eventManage(interaction, activeEvent, voiceChannel),
        });
        break;
      case 'schedule':
        if (activeEvent.scheduleId === '') {
          await interaction.guild.scheduledEvents.create({
            name: `${ event.eventName }`,
            description: `${ event.eventDescription }`,
            scheduledStartTime: Date.now() + 80000,
            image: `${ event.announceImage }`,
            entityType: 2,
            privacyLevel: 2,
            channel: activeEvent.voiceChannel,
          } as GuildScheduledEventCreateOptions).then(async (e) => {
            await e.setStatus(GuildScheduledEventStatus.Active);
            await CreatedEvent.findOneAndUpdate(
              { _id: activeEvent._id },
              { $set: { scheduleId: e.id } },
            );
            await interaction.editReply({
              content: `Событие было начато`,
            });
          });
          return;
        }
        
        await interaction.guild.scheduledEvents.delete(activeEvent.scheduleId);
        await CreatedEvent.findOneAndUpdate(
          { _id: activeEvent._id },
          { $set: { scheduleId: '' } },
        );
        await interaction.editReply({
          content: `Событие было отключено`,
        });
        break;
      case 'autoMute':
        if (voiceChannel.permissionsFor(interaction.guild.id).has(PermissionsBitField.Flags.Speak)) {
          voiceChannel = await voiceChannel.permissionOverwrites.edit(interaction.guild.id, {
            Speak: false,
          }) as VoiceChannel;
          await interaction.message.edit({
            embeds: [embeds.eventManage(event)],
            components: actionRows.eventManage(interaction, activeEvent, voiceChannel),
          } as MessageEditOptions);
          await interaction.editReply({
            content: `Автоматический мут при входе был включен`,
          });
        } else {
          voiceChannel = await voiceChannel.permissionOverwrites.edit(interaction.guild.id, {
            Speak: null,
          }) as VoiceChannel;
          await interaction.message.edit({
            embeds: [embeds.eventManage(event)],
            components: actionRows.eventManage(interaction, activeEvent, voiceChannel),
          } as MessageEditOptions);
          await interaction.editReply({
            content: `Автоматический мут при входе был выключен`,
          });
        }
        break;
      case 'lock':
        if (voiceChannel.permissionsFor(interaction.guild.id).has(PermissionsBitField.Flags.Connect)) {
          voiceChannel = await voiceChannel.permissionOverwrites.edit(interaction.guild.id, {
            Connect: false,
          }) as VoiceChannel;
          voiceChannel = await voiceChannel.permissionOverwrites.edit(guildConfig.hidden1, {
            Connect: false,
          }) as VoiceChannel;
          await interaction.message.edit({
            embeds: [embeds.eventManage(event)],
            components: actionRows.eventManage(interaction, activeEvent, voiceChannel),
          } as MessageEditOptions);
          await interaction.editReply({
            content: `Голосовой канал закрыт.`,
          });
        } else {
          voiceChannel = await voiceChannel.permissionOverwrites.edit(interaction.guild.id, {
            Connect: null,
          }) as VoiceChannel;
          voiceChannel = await voiceChannel.permissionOverwrites.edit(guildConfig.hidden1, {
            Connect: null,
          }) as VoiceChannel;
          await interaction.message.edit({
            embeds: [embeds.eventManage(event)],
            components: actionRows.eventManage(interaction, activeEvent, voiceChannel),
          } as MessageEditOptions);
          await interaction.editReply({
            content: `Голосовой канал открыт.`,
          });
        }
        break;
      case 'stats':
        await interaction.editReply({
          embeds: [embeds.eventPlayers(event, activeEvent)],
        });
        break;
      case 'endEdit':
        if (activeEvent.activityStats.size < 1) {
          await interaction.reply({
            content: `Лес рук 😋`,
            ephemeral: true,
          });
          return;
        }
        await interaction.showModal(modals.usersEdit(activeEvent));
        break;
      case 'end':
        await interaction.reply({
          content: `${ activeEvent.activityStats.size < 1 ? `Подтвердите завершение ивента \`${ event.eventName }\`` : `Подтвердите участников и завершение ивента \`${ event.eventName }\`` }`,
          embeds: activeEvent.activityStats.size >= 1 ? [embeds.eventPlayers(event, activeEvent)] : [],
          components: [actionRows.endEvent(activeEvent)],
        });
        break;
      case 'endYes':
        await voiceChannel.delete().catch(() => {
        });
        await textChannel.delete().catch(() => {
        });
        await thread.delete().catch(() => {
        });
        if (voiceChannel.parent.name.startsWith(`🎉・`)) {
          await voiceChannel.parent.delete().catch(() => {
          });
        } else if (textChannel.parent.name.startsWith(`🎉・`)) {
          await textChannel.parent.delete().catch(() => {
          });
        } else if (thread.parent.name.startsWith(`🎉・`)) {
          await thread.parent.delete().catch(() => {
          });
        } else {
          voiceChannel = client.channels.cache.get(activeEvent.voiceChannel) as VoiceChannel ??
            await interaction.guild.channels.fetch(activeEvent.voiceChannel) as VoiceChannel;
          await voiceChannel.parent.delete().catch(() => {});
        }
        
        await CreatedEvent.updateOne(
          { _id: params.eventId },
          {
            $set: {
              voiceChannel: null,
              manageThread: null,
              textChannel: null,
              statMessage: null,
              isActive: false,
              finished: true,
            },
          },
        );
        
        if (activeEvent.activeTime > 10) {
          await Eventer.findOneAndUpdate(
            { guild: interaction.guild.id, user: interaction.user.id },
            {
              $inc: {
                eventsHeld: 1,
                points: activeEvent.points.toFixed(1),
                curEventsHeld: 1,
                curPoints: activeEvent.points.toFixed(1),
              },
            },
            { upsert: true, new: true },
          );
        }
        
        const logChannel = await interaction.guild.channels.fetch(guildConfig.logsChannel) as TextChannel;
        
        if (config.ecoToken.length > 1) {
          const errUsers = new Map<string, number>;
          for (const [id, count] of activeEvent.activityStats) {
            if (count < 5 || activeEvent.denyActivityStat.has(id)) continue;
            const url = `https://meta-spark.yokkkoso.me/discord/users/${ interaction.guild.id }/${ id }/award?apiKey=${ config.ecoToken }`;
            const data = { amount: count };
            
            await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data),
            }).then(async (res) => {
              if (!res.ok) {
                errUsers.set(id, count);
                console.log(`Payment | ${ res.status }\n ${ res.body }`);
              }
            });
          }
          
          activeEvent = await CreatedEvent.findOneAndUpdate(
            { _id: activeEvent._id },
            { $set: { errUsers: errUsers } },
            { new: true },
          );
          
          if (errUsers.size >= 1) {
            await logChannel.send({
              embeds: [embeds.eventReport(event, activeEvent), embeds.eventPlayers(event, activeEvent)],
              components: [actionRows.retryIssuance(String(activeEvent._id))],
            });
            return;
          }
        }
        
        await logChannel.send({
          embeds: [embeds.eventReport(event, activeEvent), embeds.eventPlayers(event, activeEvent)],
        });
        break;
      case 'endNo':
        await interaction.message.delete();
        break;
      case 'slots':
        await interaction.showModal(modals.userLimit(activeEvent));
        break;
      case 'ping':
        if ((new Date().getTime() - new Date(activeEvent.lastPing).getTime()) < 10 * 60 * 1000) {
          await interaction.editReply({
            content: `Прошло менее 10 минут с последнего пинга`,
            components: [],
          });
          return;
        }
        await interaction.editReply({
          content: `🔔`,
          components: [],
        });
        const announceChannel = await interaction.guild.channels.fetch(guildConfig.announceChannel) as TextBasedChannel;
        await announceChannel.send({
          content: `<@&${ guildConfig.eventNotifyRole }>`,
          embeds: [embeds.announceEmbed(event, activeEvent)],
        });
        activeEvent.lastPing = new Date();
        await activeEvent.save();
        break;
    }
  },
});

new Modal({
  customId: `manage/:action/:eventId`,
  isFromMessage: true,
  
  async run(interaction, params) {
    const activeEvent = await CreatedEvent.findOne({ _id: params.eventId });
    const event = await Event.findOne({ _id: activeEvent.eventId });
    
    switch (params.action) {
      case 'slots':
        const limit = interaction.fields.getTextInputValue(`limit`);
        await interaction.deferUpdate();
        const vc = await interaction.guild.channels.fetch(activeEvent.voiceChannel) as VoiceBasedChannel;
        await vc.setUserLimit(Number(limit));
        
        await interaction.followUp({
          content: `Лимит комнаты <#${ vc.id }> изменен на **${ limit }**`,
          ephemeral: true,
        });
        break;
      case 'statsEdit':
        const numbers = interaction.fields.getTextInputValue('id');
        await interaction.deferUpdate();
        const arr = numbers.split(', ').map(Number);
        const activityStats = Array.from(activeEvent.activityStats);
        const denyMap = activeEvent.denyActivityStat;
        
        for (const num of arr) {
          if (denyMap.has(activityStats[num - 1][0])) {
            denyMap.delete(activityStats[num - 1][0]);
          } else {
            denyMap.set(activityStats[num - 1][0], activityStats[num - 1][1]);
          }
        }
        
        await CreatedEvent.findOneAndUpdate(
          { _id: activeEvent._id },
          { $set: { denyActivityStat: denyMap } },
        );
        
        await interaction.message.edit({
          content: `${ activeEvent.activityStats.size < 1 ? `Подтвердите завершение ивента \`${ event.eventName }\`` : `Подтвердите участников и завершение ивента \`${ event.eventName }\`` }`,
          embeds: activeEvent.activityStats.size >= 1 ? [embeds.eventPlayers(event, activeEvent)] : [],
          components: [actionRows.endEvent(activeEvent)],
        });
        break;
    }
  },
});

new Component({
  customId: `retryIssuance/:activeEventId`,
  type: ComponentType.Button,
  
  async run(interaction, params) {
    let activeEvent = await CreatedEvent.findOne({ _id: params.activeEventId });
    const event = await Event.findOne({ _id: activeEvent.eventId });
    await interaction.deferReply({ ephemeral: true });
    
    if (!activeEvent) {
      await interaction.editReply({
        content: `Запись не найдена.`,
      });
      await interaction.message.edit({
        components: [],
      });
    }
    
    if (activeEvent.errUsers.size <= 0) {
      await interaction.message.edit({
        embeds: [embeds.eventReport(event, activeEvent), embeds.eventPlayers(event, activeEvent)],
        components: [],
      } as MessageEditOptions);
      
      await interaction.editReply({
        content: `Всё гуд`,
      });
      return;
    }
    
    if (config.ecoToken.length > 1) {
      const errUsers = activeEvent.errUsers;
      for (const [id, count] of activeEvent.errUsers) {
        const url = `https://meta-spark.yokkkoso.me/discord/users/${ interaction.guild.id }/${ id }/award?apiKey=${ config.ecoToken }`;
        const data = { amount: count };
        
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }).then(async (res) => {
          if (!res.ok) {
            console.log(`Payment | `, res.statusText);
          } else {
            errUsers.delete(id);
          }
        });
      }
      
      activeEvent = await CreatedEvent.findOneAndUpdate(
        { _id: activeEvent._id },
        { $set: { errUsers: errUsers } },
        { new: true },
      );
      
      if (errUsers.size >= 1) {
        await interaction.message.edit({
          embeds: [embeds.eventReport(event, activeEvent), embeds.eventPlayers(event, activeEvent)],
          components: [actionRows.retryIssuance(String(activeEvent._id))],
        } as MessageEditOptions);
        await interaction.editReply({
          content: `Попробуйте позже.`,
        });
        return;
      } else {
        await interaction.message.edit({
          embeds: [embeds.eventReport(event, activeEvent), embeds.eventPlayers(event, activeEvent)],
          components: [],
        } as MessageEditOptions);
        
        await interaction.editReply({
          content: `Всё гуд`,
        });
        return;
      }
    }
  },
});