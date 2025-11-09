import { Command } from '../../../../utils/structures/Command';
import { ApplicationCommandOptionType, ApplicationCommandType, GuildMember, PermissionFlagsBits } from 'discord.js';
import embeds from '../../../../data/embeds';
import { guildsCfg } from '../../../../guildsCfg';
import actionRows from '../../../../data/actionRows';

new Command({
  name: 'event-profile',
  description: 'Профиль ивентёра',
  type: ApplicationCommandType.ChatInput,
  options: [{
    name: 'пользователь',
    description: 'Пользователь, чей профиль просмотреть',
    type: ApplicationCommandOptionType.User,
  }],
  
  async run(interaction) {
    const member = (interaction.options.getMember('пользователь') ?? interaction.member) as GuildMember;
    const guildConfig = guildsCfg[interaction.guild.id];
    
    if (!member.roles.cache.has(guildConfig.eventerRole) && member.id !== `402707121348804608`) {
      await interaction.reply({
        content: `Эта команда только для <@&${ guildConfig.eventerRole }>`,
        ephemeral: true,
      });
      return;
    }
    
    await interaction.deferReply();
    const isAdmin = (interaction.member as GuildMember).roles.cache.has(guildConfig.adminRole) || interaction.user.id === `402707121348804608`;
    await interaction.editReply({
      embeds: [await embeds.eventerProfile(interaction, member, 'current')],
      components: actionRows.profileButtons(interaction, member, false, true, false, isAdmin),
    });
  },
});