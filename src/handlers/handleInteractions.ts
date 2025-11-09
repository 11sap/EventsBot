import { Core } from '../core/client';
import { glob } from 'glob';
import { Component } from '../utils/structures/Component';
import { Command } from '../utils/structures/Command';

export async function handleInteractions(client: Core): Promise<void> {
  const interactionPaths = await glob([`./dist/interactions/**/*.js`], { absolute: true });
  await Promise.all(interactionPaths.map(async path => import(`${ path }`)));
  Command.logCommands();
  Component.logComponents();
}
