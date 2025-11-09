import { Core } from '../core/client';
import { glob } from 'glob';
import { Event } from '../utils/structures/Event';

export async function handleEvents(client: Core): Promise<void> {
  const eventsPaths = await glob([`./dist/events/**/*.js`], { absolute: true });
  await Promise.all(eventsPaths.map(async path => import(`${ path }`)));
  Event.logEvents();
  Event.registerEvents(client);
  //console.log(Event.list);
}
