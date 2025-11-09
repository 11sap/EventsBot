import { REST, Routes, Snowflake } from 'discord.js';
import { config } from '../config';

const rest = new REST().setToken(config.token);

export async function routeGuildCommands(guildId: string, commands) {
  try {
    if (commands.length <= 0) return;
    
    const data = await rest.put(
      Routes.applicationGuildCommands(config.clientId as Snowflake, guildId as Snowflake),
      { body: commands },
    );
    // @ts-ignore
    //console.log(`Successfully reloaded ${ data.length } application (/) commands to ${ guildId }.`);
  } catch (error) {
    console.error(error);
  }
};

export async function routeCommands(commands) {
  try {
    if (commands.length <= 0) return;
    
    const data = await rest.put(
      Routes.applicationCommands(config.clientId as Snowflake),
      { body: commands },
    );
    // @ts-ignore
    //console.log(`Successfully reloaded ${ data.length } application (/).`);
  } catch (error) {
    console.error(error);
  }
};