import { Component } from '../../../../../utils/structures/Component';
import { ComponentType, GuildMember } from 'discord.js';
import modals from '../../../../../data/modals';
import embeds from '../../../../../data/embeds';
import actionRows from '../../../../../data/actionRows';
import { Event } from '../../../../../models/Event';
import { Modal } from '../../../../../utils/structures/Modal';
import { client } from '../../../../../index';
import { guildsCfg } from '../../../../../guildsCfg';

new Component({
  customId: `panel/:action/:userId/:eventId`,
  type: ComponentType.Button,
  cache: 'cached',
  
  async run(interaction, params) {
    if (params.userId !== interaction.user.id) {
      await interaction.reply({ content: `👻`, ephemeral: true });
      return;
    }
    
    const guildConfig = guildsCfg[interaction.guild.id];
    if (!(interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Мал и не удал`,
        ephemeral: true,
      });
      return;
    }
    
    switch (params.action) {
      case 'select':
        await interaction.showModal(await modals.selectEvent());
        break;
      case 'add':
        await interaction.showModal(await modals.addEvent());
        break;
      case 'edit':
        const event1 = client.eventsList.filter(event => event._id == params.eventId)[0];
        if (!event1) {
          await interaction.update({
            embeds: [
              embeds.msgNotification(
                interaction,
                ` `,
                `Ивент не найден.`,
              ),
            ],
            components: [],
          });
          return;
        }
        await interaction.showModal(await modals.editEvent(event1));
        break;
      case 'editLimit':
        const event3 = client.eventsList.filter(event => event._id == params.eventId)[0];
        if (!event3) {
          await interaction.update({
            embeds: [
              embeds.msgNotification(
                interaction,
                ` `,
                `Ивент не найден.`,
              ),
            ],
            components: [],
          });
          return;
        }
        await interaction.showModal(await modals.editLimit(event3));
        break;
      case 'remove':
        const event2 = client.eventsList.filter(event => event._id == params.eventId)[0];
        if (!event2) {
          await interaction.update({
            embeds: [
              embeds.msgNotification(
                interaction,
                ` `,
                `Ивент не найден.`,
              ),
            ],
            components: [],
          });
          return;
        }
        
        await interaction.update({
          embeds: [
            embeds.msgNotification(
              interaction,
              `Ивент — ${ event2.eventName }`,
              `Подтвердите удаление`,
            ),
          ],
          components: [
            actionRows.acceptOrDecline(
              `delEvent/accept/${ params.userId }/${ params.eventId }`,
              `delEvent/decline/${ params.userId }/${ params.eventId }`,
            ),
          ],
        });
        break;
    }
  },
});

new Component({
  customId: `delEvent/:action/:userId/:eventId`,
  type: ComponentType.Button,
  
  async run(interaction, params) {
    if (params.userId !== interaction.user.id) {
      await interaction.reply({ content: `👻`, ephemeral: true });
      return;
    }
    
    const guildConfig = guildsCfg[interaction.guild.id];
    if (!(interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Мал и не удал`,
        ephemeral: true,
      });
      return;
    }
    
    const event = client.eventsList.filter(event => event._id == params.eventId)[0];
    switch (params.action) {
      case 'accept':
        await Event.deleteOne({ _id: event._id });
        await interaction.update({
          content: `Ивент \`${ event.eventName }\` удалён.`,
          embeds: [],
          components: [actionRows.backBtn(`backToSelect/${ interaction.user.id }`)],
        });
        client.eventsList = await Event.find({}).sort({ createdAt: 1 });
        break;
      case 'decline':
        await interaction.update({
          embeds: [embeds.manageEvent(event)],
          components: [actionRows.manageEvent(interaction, event)],
        });
        break;
    }
  },
});

new Modal({
  customId: `panel/:action`,
  async run(interaction, params) {
    const guildConfig = guildsCfg[interaction.guild.id];
    if (!(interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Мал и не удал`,
        ephemeral: true,
      });
      return;
    }
    
    switch (params.action) {
      case 'addSubmit':
        const newEvent = await Event.create({
          guild: interaction.guild.id,
          eventName: interaction.fields.getTextInputValue(`eventName`),
          eventDescription: interaction.fields.getTextInputValue(`eventDescription`),
          announceImage: interaction.fields.getTextInputValue(`announceImage`),
          eventPoints: interaction.fields.getTextInputValue(`eventPoints`),
          eventAward: interaction.fields.getTextInputValue(`eventAward`),
        });
        
        client.eventsList = await Event.find({}).sort({ createdAt: 1 });
        await interaction.deferUpdate();
        await interaction.message.edit({
          embeds: [embeds.manageEvent(newEvent)],
          components: [actionRows.manageEvent(interaction, newEvent)],
        });
        break;
      case 'selectSubmit':
        const event = client.eventsList[Number(interaction.fields.getTextInputValue(`id`)) - 1];
        if (!event) {
          await interaction.reply({
            embeds: [
              embeds.msgNotification(
                interaction,
                `Выбор ивента`,
                `Ивент не найден.`,
              ),
            ],
            components: [],
            ephemeral: true,
          });
          return;
        }
        
        client.eventsList = await Event.find({}).sort({ createdAt: 1 });
        await interaction.deferUpdate();
        await interaction.message.edit({
          embeds: [embeds.manageEvent(event)],
          components: [actionRows.manageEvent(interaction, event)],
        });
        break;
    }
  },
});

new Modal({
  customId: `panel/:action/:eventId`,
  cache: 'cached',
  async run(interaction, params) {
    const guildConfig = guildsCfg[interaction.guild.id];
    if (!(interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Мал и не удал`,
        ephemeral: true,
      });
      return;
    }
    switch (params.action) {
      case 'editSubmit':
        const editedEvent = await Event.findOneAndUpdate(
          { _id: params.eventId },
          {
            $set: {
              eventName: interaction.fields.getTextInputValue(`eventName`),
              eventDescription: interaction.fields.getTextInputValue(`eventDescription`),
              announceImage: interaction.fields.getTextInputValue(`announceImage`),
              eventPoints: Number(interaction.fields.getTextInputValue(`eventPoints`)),
              eventAward: Number(interaction.fields.getTextInputValue(`eventAward`)),
            },
          },
          { upsert: true, new: true },
        );
        
        client.eventsList = await Event.find({}).sort({ createdAt: 1 });
        await interaction.deferUpdate();
        await interaction.message.edit({
          embeds: [embeds.manageEvent(editedEvent)],
          components: [actionRows.manageEvent(interaction, editedEvent)],
        });
        break;
      
      case 'limitsSubmit':
        const editedLimits = await Event.findOneAndUpdate(
          { _id: params.eventId },
          {
            $set: {
              minUsers: interaction.fields.getTextInputValue(`minUsers`),
              maxUsers: interaction.fields.getTextInputValue(`maxUsers`),
            },
          },
          { upsert: true, new: true },
        );
        
        client.eventsList = await Event.find({}).sort({ createdAt: 1 });
        await interaction.deferUpdate();
        await interaction.message.edit({
          embeds: [embeds.manageEvent(editedLimits)],
          components: [actionRows.manageEvent(interaction, editedLimits)],
        });
        break;
    }
  },
});