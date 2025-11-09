import { Command } from '../../../../utils/structures/Command';
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  CategoryChannel,
  ChannelType,
  GuildMember,
  GuildScheduledEventStatus,
  MessageCreateOptions,
  PermissionsBitField,
} from 'discord.js';
import { client } from '../../../../index';
import embeds from '../../../../data/embeds';
import { CreatedEvent } from '../../../../models/CreatedEvents';
import { Event } from '../../../../models/Event';
import actionRows from '../../../../data/actionRows';
import { guildsCfg } from '../../../../guildsCfg';

new Command({
  name: 'event-create',
  description: 'Запустить ивент',
  type: ApplicationCommandType.ChatInput,
  options: [{
    name: 'название',
    description: 'Событие которое желаете провести',
    type: ApplicationCommandOptionType.String,
    autocomplete: true,
  }],
  
  async autocomplete(interaction) {
    const focused = interaction.options.getFocused();
    const filtered = client.eventsList.filter(
      event => ((client.eventsList.indexOf(event) + 1) + `. ` + event.eventName.toLowerCase()).includes(focused.toLowerCase()),
    );
    
    if (filtered.length < 1) return;
    
    const choices = filtered.map((event, index) => ({
      name: `${ client.eventsList.indexOf(event) + 1 }. ${ event.eventName }`, value: String(event._id),
    }));
    
    interaction.respond(choices.slice(0, 25));
  },
  
  async run(interaction) {
    const member = (interaction.member ?? interaction.options.getMember('пользователь')) as GuildMember;
    const guildConfig = guildsCfg[interaction.guild.id];
    if (!guildConfig) return;
    
    await interaction.deferReply({ ephemeral: true });
    
    if (!member.roles.cache.has(guildConfig.eventerRole) && member.id !== `402707121348804608`) {
      await interaction.editReply({
        content: `Эту команду могут использовать только <@&${ guildConfig.eventerRole }>`,
      });
      return;
    }
    
    const eventId = interaction.options?.getString(`название`);
    if (!eventId) {
      await interaction.editReply({
        embeds: [await embeds.manageEvents(interaction, client.eventsList)],
      });
      return;
    }
    
    const event = await Event.findOne({ _id: eventId }).catch(async (e) => {
      await interaction.editReply({ content: `👻` });
      return;
    });
    
    if (!event) {
      await interaction.editReply({ content: `👻` });
      return;
    }
    
    if (client.eventsList.length < 1) {
      await interaction.editReply({
        content: `Что-то пошло не так.`,
      });
      return;
    }
    
    const haveActiveEvent = await CreatedEvent.findOne({
      guild: interaction.guild.id,
      eventerId: interaction.user.id,
      finished: false,
    });
    
    if (haveActiveEvent) {
      const isDeleted = await interaction.guild.channels.fetch(haveActiveEvent.manageThread).catch(() => {
      });
      if (isDeleted) {
        await interaction.editReply({
          content: `Завершите активный ивент либо попробуйте чуть позже.`,
        });
        return;
      } else {
        haveActiveEvent.isActive = false;
        haveActiveEvent.finished = true;
        await haveActiveEvent.save();
      }
    }
    
    const eventerCategory = await interaction.guild.channels.fetch(guildConfig.eventerCategory) as CategoryChannel;
    
    const eventCategory = await interaction.guild.channels.create({
      name: `🎉・${ event.eventName } - ${ interaction.user.username }`,
      type: ChannelType.GuildCategory,
      position: eventerCategory.position,
      permissionOverwrites: [
        {
          id: guildConfig.hidden4,
          allow: [
            PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak, PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.KickMembers, PermissionsBitField.Flags.DeafenMembers,
          ],
        },
        {
          id: guildConfig.hidden3,
          allow: [
            PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak, PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.KickMembers, PermissionsBitField.Flags.DeafenMembers,
          ],
        },
        {
          id: guildConfig.hidden2,
          allow: [
            PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak, PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.KickMembers, PermissionsBitField.Flags.DeafenMembers,
          ],
        },
        {
          id: guildConfig.hidden1,
          allow: [
            PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak, PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.KickMembers, PermissionsBitField.Flags.DeafenMembers,
          ],
        },
        {
          id: guildConfig.adminRole,
          allow: [
            PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak, PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.KickMembers, PermissionsBitField.Flags.DeafenMembers,
          ],
        },
        {
          id: guildConfig.curatorRole,
          allow: [
            PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak, PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.KickMembers, PermissionsBitField.Flags.DeafenMembers,
          ],
        },
        {
          id: guildConfig.eventerRole,
          allow: [
            PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak, PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.KickMembers, PermissionsBitField.Flags.DeafenMembers,
          ],
        },
        {
          id: guildConfig.eventBanRole,
          deny: [PermissionsBitField.Flags.Connect],
        },
        {
          id: guildConfig.voiceMuteRole,
          deny: [PermissionsBitField.Flags.Speak],
        },
        {
          id: guildConfig.textMuteRole,
          deny: [PermissionsBitField.Flags.SendMessages],
        },
        {
          id: guildConfig.noAccessRole,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
        {
          id: guildConfig.banRole,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
      ],
    });
    
    const voiceChannel = await interaction.guild.channels.create({
        name: `🧡・${ event.eventName }`,
        type: ChannelType.GuildVoice,
        parent: eventCategory,
      },
    );
    
    const textChannel = await interaction.guild.channels.create({
        name: `🎆️・${ event.eventName }-чат`,
        type: ChannelType.GuildText,
        parent: eventCategory,
        permissionOverwrites: [
          {
            id: guildConfig.hidden4,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.hidden3,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.hidden2,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.hidden1,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.adminRole,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.curatorRole,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.eventerRole,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.textMuteRole,
            deny: [PermissionsBitField.Flags.SendMessages],
          },
          {
            id: guildConfig.noAccessRole,
            deny: [PermissionsBitField.Flags.ViewChannel],
          },
          {
            id: guildConfig.banRole,
            deny: [PermissionsBitField.Flags.ViewChannel],
          },
          {
            id: interaction.guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel],
          },
        ],
      },
    );
    
    if (event.maxUsers > 0) await voiceChannel.setUserLimit(event.maxUsers);
    
    const thread = await interaction.guild.channels.create({
        name: `👾・Управление`,
        type: ChannelType.GuildText,
        parent: eventCategory,
        permissionOverwrites: [
          {
            id: guildConfig.hidden4,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.hidden3,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.hidden2,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.hidden1,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.adminRole,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.curatorRole,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: guildConfig.eventerRole,
            allow: [
              PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageMessages,
              PermissionsBitField.Flags.ViewChannel,
            ],
          },
          {
            id: interaction.guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel],
          },
        ],
      },
    );
    
    const activeEvent = await CreatedEvent.create({
      guild: interaction.guild.id,
      eventId: eventId,
      eventerId: interaction.user.id,
      announceChannel: guildConfig.announceChannel,
      voiceChannel: voiceChannel.id,
      manageThread: thread.id,
      textChannel: textChannel.id,
    });
    
    await thread.send({
      embeds: [embeds.justImage(event)],
    });
    
    const statMsg = await thread.send({
      embeds: [embeds.eventStats(event, activeEvent)],
    });
    
    await thread.send({
      embeds: [embeds.eventManage(event)],
      components: actionRows.eventManage(interaction, activeEvent, voiceChannel),
    } as MessageCreateOptions);
    
    await CreatedEvent.findOneAndUpdate(
      { _id: activeEvent._id },
      { $set: { statMessage: statMsg.id } },
    );
    
    await interaction.editReply({
      content: `Okay let's go <#${ activeEvent.voiceChannel }>, <#${ activeEvent.manageThread }>`,
    });
  },
});