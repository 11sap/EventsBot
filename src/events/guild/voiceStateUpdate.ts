import { Events, TextChannel } from 'discord.js';
import { Event } from '../../utils/structures/Event';
import { config } from '../../config';
import { CreatedEvent } from '../../models/CreatedEvents';

new Event({
  name: `addToChat`,
  event: Events.VoiceStateUpdate,
  
  async run(client, oldState, newState) {
    //const guildConfig = config[newState.guild.id ?? oldState.guild.id];

    if (newState.channel) {
      if (!newState.channel.parent?.name.startsWith(`🎉・`)) return;
      
      const activeEvent = await CreatedEvent.findOne(
        { guild: newState.guild.id, voiceChannel: newState.channel.id },
      );
      if (!activeEvent) return;
      
      const textChannel = newState.guild.channels.cache.get(activeEvent.textChannel) as TextChannel;
      if (!textChannel) return;
      
      await textChannel.permissionOverwrites.edit(newState.member.id, {
        SendMessages: true,
        ViewChannel: true,
      });
    }
    // else if (oldState.channel && !newState.channel) { //если вышел
    //   // if (oldState.channel.parent !== guildConfig.eventerCategory) return;
    //   // TODO: add..
    //
    // } else if (oldState && newState) { // переместился
    //   // if (newState.channel.parent === guildConfig.eventerCategory &&
    //   //   oldState.channel.parent === guildConfig.eventerCategory
    //   // ) return;
    //
    // }
  },
});




