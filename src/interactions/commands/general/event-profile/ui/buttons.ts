import { Component } from '../../../../../utils/structures/Component';
import { ComponentType, GuildMember } from 'discord.js';
import embeds from '../../../../../data/embeds';
import actionRows from '../../../../../data/actionRows';
import modals from '../../../../../data/modals';
import { Eventer } from '../../../../../models/Eventer';
import { Modal } from '../../../../../utils/structures/Modal';
import { guildsCfg } from '../../../../../guildsCfg';


new Component({
  customId: `profile/:type/:userId/:memberId`,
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
    const isAdmin = (interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) || interaction.user.id === `402707121348804608`;
    switch (params.type) {
      case 'all':
        await interaction.update({
          embeds: [await embeds.eventerProfile(interaction, member, 'all')],
          components: actionRows.profileButtons(interaction, member, true, false, false, isAdmin),
        });
        break;
      case 'current':
        await interaction.update({
          embeds: [await embeds.eventerProfile(interaction, member, 'current')],
          components: actionRows.profileButtons(interaction, member, false, true, false, isAdmin),
        });
        break;
      case 'last':
        await interaction.update({
          embeds: [await embeds.eventerProfile(interaction, member, 'last')],
          components: actionRows.profileButtons(interaction, member, false, false, true, isAdmin),
        });
        break;
    }
  },
});

new Component({
  customId: `profile/:type/edit/:userId/:memberId`,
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
    
    if (!member.roles.cache.has(guildConfig.eventerRole) && member.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Эта команда только для <@&${ guildConfig.eventerRole }>`,
        ephemeral: true,
      });
      return;
    }
    
    if (!(interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) && interaction.user.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Мал и не удал`,
        ephemeral: true,
      });
      return;
    }
    
    const eventer = await Eventer.findOne(
      { guild: interaction.guild.id, user: member.id },
    );
    await interaction.showModal(await modals.eventerEdit(eventer, params.type));
  },
});

new Modal({
  customId: `eventer/editSubmit/:eventer/:type`,
  isFromMessage: true,
  
  async run(interaction, params) {
    const guildConfig = guildsCfg[interaction.guild.id];
    
    let eventer;
    switch (params.type) {
      case 'current':
        eventer = await Eventer.findByIdAndUpdate(params.eventer, {
          curEventsHeld: interaction.fields.getTextInputValue(`events`),
          curPoints: interaction.fields.getTextInputValue(`points`),
        });
        break;
      case 'last':
        eventer = await Eventer.findByIdAndUpdate(params.eventer, {
          oldEventsHeld: interaction.fields.getTextInputValue(`events`),
          oldPoints: interaction.fields.getTextInputValue(`points`),
        });
        break;
      case 'all':
        eventer = await Eventer.findByIdAndUpdate(params.eventer, {
          eventsHeld: interaction.fields.getTextInputValue(`events`),
          points: interaction.fields.getTextInputValue(`points`),
        });
        break;
    }
    
    
    const member = await interaction.guild.members.fetch(eventer.user) as GuildMember;
    const isAdmin = (interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole);
    
    await interaction.deferUpdate();
    await interaction.message.edit({
      embeds: [await embeds.eventerProfile(interaction, member, params.type)],
      components: actionRows.profileButtons(interaction, member, params.type === 'all', params.type === 'current', params.type === 'last', isAdmin),
    });
  },
});