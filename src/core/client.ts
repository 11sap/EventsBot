import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import { IEvent } from '../models/Event';
import { ICreatedEvent } from '../models/CreatedEvents';
import { UserGuilds } from '../utils/checkGuilds';

export class Core extends Client {
  public configs = new Collection<string, any>();
  public cooldowns = new Collection<string, any>();
  public eventsList: IEvent[] = [];
  public activeEvents: ICreatedEvent[] = [];
  public checker = new UserGuilds(``);
  
  constructor() {
    super({
      intents: [
        GatewayIntentBits.GuildScheduledEvents,
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildEmojisAndStickers,
        GatewayIntentBits.GuildIntegrations,
        GatewayIntentBits.GuildWebhooks,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildMessageTyping,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
      ],
      partials: [
        Partials.Message,
        Partials.Channel,
        Partials.User,
        Partials.GuildMember,
        Partials.ThreadMember,
        Partials.GuildScheduledEvent,
        Partials.Reaction,
      ],
      allowedMentions: {
        parse: ['users', 'roles'],
        repliedUser: true,
      },
    });
  }
  
}
