import * as pathToRegexp from 'path-to-regexp';
import { Core } from '../core/client';
import { TextChannel } from 'discord.js';

export function getCustomIdParams(definition: string, customId: string) {
  const keys: pathToRegexp.Key[] = [];
  const regex = pathToRegexp.pathToRegexp(definition, keys);
  const match = regex.exec(customId);
  
  if (!match) return null;
  
  const params: { [key: string]: string | string[] } = {};
  
  keys.forEach((key, index) => {
    const paramName = `${ key.name }`;
    const value = match[index + 1];
    
    if (paramName) {
      const arrayParamName = paramName.match(/^\[(.*)\]$/);
      if (arrayParamName) {
        params[arrayParamName[1]] = value.split(',').filter(Boolean);
      } else {
        params[paramName] = value;
      }
    }
  });
  return params;
}

export function isValidURL(string) {
  try {
    new URL(string);
    return true;
  } catch (e) {
    return false;
  }
}

function formatTime(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${ day }.${ month } ${ hours }:${ minutes }:${ seconds }`;
}

export async function customChanges(client: Core) {
  const originalConsoleLog = console.log;
  console.log = async function(...args) {
    const textChannel = client.channels.cache.get(`1270348649280573480`) as TextChannel;
    await textChannel.send({
      content:
        `\`\`\`\n` +
        `${ formatTime(new Date()) } | ` + `${ args instanceof Error ? args.stack : args }\n` +
        `\`\`\``,
    });

    originalConsoleLog.apply(console, args);
  };
}