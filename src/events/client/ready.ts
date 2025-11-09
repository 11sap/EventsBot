import { Events, PermissionFlagsBits, ThreadChannel, VoiceBasedChannel } from 'discord.js';
import { Event } from '../../utils/structures/Event';
import { Event as dbEvent } from '../../models/Event';
import { connect } from 'mongoose';
import { Command } from '../../utils/structures/Command';
import { CreatedEvent } from '../../models/CreatedEvents';
import embeds from '../../data/embeds';
import { routeCommands } from '../../core/rest';
import { Eventer, getLastSunday } from '../../models/Eventer';

new Event({
  name: `ready`,
  event: Events.ClientReady,
  async run(client) {
    console.log(
      `Client :: 💚 ${ client.user?.tag } logged in ${ process.uptime().toFixed(2) } seconds`,
    );
    
    await connect(`` || '').then(() => {
      console.log(`💚 MongoDB connected`);
    }).catch(console.error);
    
    client.user?.setStatus('dnd');
    
    const commands = Array.from(Command.list.values())
      .filter(command => command.type !== 'prefix');
    
    await routeCommands(commands);
    
    client.eventsList = await dbEvent.find({}).sort({ createdAt: 1 });
    
    setInterval(async () => {
      const activeEvents = await CreatedEvent.find({ isActive: true, finished: false });
      for (const activeEvent of activeEvents) {
        let guild = await client.guilds.fetch(activeEvent.guild).catch(() => {
        });
        if (!guild) {
          activeEvent.isActive = false;
          activeEvent.finished = true;
          await activeEvent.save();
          continue;
        }
        
        let channel = await guild.channels.fetch(activeEvent.voiceChannel).catch(() => {
        }) as VoiceBasedChannel;
        if (!channel) {
          activeEvent.isActive = false;
          activeEvent.finished = true;
          await activeEvent.save();
          continue;
        }
        
        let event = client.eventsList.find((e) => String(e._id) == String(activeEvent.eventId));
        if (!event) {
          event = await dbEvent.findOne({ _id: activeEvent.eventId });
          if (!event) continue;
        }
        
        if (channel.members.size <= 2) continue;
        activeEvent.activeTime += 1;
        for (const [memberId, member] of channel.members) {
          if (memberId === activeEvent.eventerId) activeEvent.points += event.eventPoints;
          
          if (activeEvent.activityStats.get(memberId)) {
            activeEvent.activityStats.set(memberId, activeEvent.activityStats.get(memberId) + 1);
          } else {
            activeEvent.activityStats.set(memberId, 1);
          }
        }
        
        const manageThread = await guild.channels.fetch(activeEvent.manageThread).catch() as ThreadChannel;
        await (await manageThread.messages.fetch(activeEvent.statMessage)).edit({
          embeds: [embeds.eventStats(event, activeEvent)],
        });
        
        await activeEvent.save();
      }
    }, 60_000);
    
    const sevenDaysAgo = new Date();
    const eventers = await Eventer.find(
      { lastUpdate: { $lt: sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7) } },
    );
    
    for (const eventer of eventers) {
      eventer.oldPoints = eventer.curPoints;
      eventer.curPoints = 0;
      eventer.oldEventsHeld = eventer.curEventsHeld;
      eventer.curEventsHeld = 0;
      eventer.lastUpdate = getLastSunday();
      await eventer.save();
    }
  },
});
