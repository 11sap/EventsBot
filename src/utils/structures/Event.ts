import { Client, ClientEvents, Collection } from 'discord.js';
import { Core } from '../../core/client';

interface EventData<EventName extends keyof ClientEvents> {
  name: string;
  event: EventName;
  once?: boolean;
  
  run(client: Core, ...args: ClientEvents[EventName]): void;
}

export class Event<EventName extends keyof ClientEvents> {
  public static list = new Collection<keyof ClientEvents, Collection<string, EventData<any>>>();
  
  constructor(data: EventData<EventName>) {
    const events = Event.list.get(data.event) ?? new Collection();
    events.set(data.name, data);
    Event.list.set(data.event, events);
  }
  
  public static registerEvents(client: Core) {
    Event.list.forEach((collection, event) => {
      const handlers = collection.map(({ run, once }) => ({ run, once }));
      client.on(event, (...args) => {
        handlers.forEach(({ run, once }) => !once && run(client, ...args));
      });
      client.once(event, (...args) => {
        handlers.forEach(({ run, once }) => once && run(client, ...args));
      });
    });
  }
  
  public static logEvents() {
    for (const events of Event.list.values()) {
      events.forEach(({ name }) => {
        console.log(`Events :: 📗 ${ name } loaded!`);
      });
    }
  }
}