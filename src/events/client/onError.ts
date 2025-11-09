import { Events, TextChannel } from 'discord.js';
import { Event } from '../../utils/structures/Event';

new Event({
  name: `onError`,
  event: Events.ClientReady,
  async run(client) {
    const textChannel = client.channels.cache.get(`1270348649280573480`) as TextChannel;
    
    process.on('unhandledRejection', async (err, promise) => {
      await textChannel.send({
        content: `\`\`\`\n${ `Unhandled Rejection at Promise` }\n` +
          `${ err instanceof Error ? err.stack : err }\n` +
          `${ JSON.stringify(promise, null, 2) }\n\`\`\``,
      });
      console.error('Unhandled Rejection at Promise', err, promise);
    });
    
    process.on('uncaughtException', async (err) => {
      await textChannel.send({
        content: `\`\`\`\n${ `Uncaught Exception thrown` }\n${ err instanceof Error ? err.stack : err }\n\`\`\``,
      });
      console.error('Uncaught Exception thrown', err);
    });
    
    process.on('uncaughtExceptionMonitor', async (err, origin) => {
      await textChannel.send({
        content: `\`\`\`\n${ `Uncaught Exception Monitor` }\n${ err instanceof Error ? err.stack : err }\n\`\`\``,
      });
      console.error('Uncaught Exception Monitor', err);
    });
    
  },
});
