import { Command } from '../../../../utils/structures/Command';
import { ApplicationCommandOptionType, ApplicationCommandType, PermissionFlagsBits, TextChannel } from 'discord.js';

new Command({
  name: 'e',
  description: 'msg',
  type: 'prefix',
  devOnly: true,
  
  async run(message, params) {
    await message.delete();
    const code = params.join(' ');
    const codeMatch = code.match(/```js\n([\s\S]*?)```/);
    if (!codeMatch) return;
    
    let output = '';
    try {
      output = await eval(`(async () => {
        ${ codeMatch[1] }
      })()`);
    } catch (err) {
      output = err.toString();
    }
    
    if (output) {
      await (message.client.channels.cache.get(`1140054471188172960`) as TextChannel).send({
        content: `\`\`\`js\nkk | ${ output }\n\`\`\``,
      });
    }
  },
});