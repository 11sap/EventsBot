import {
  ApplicationCommandType,
  AutocompleteInteraction,
  CacheType,
  ChatInputApplicationCommandData,
  ChatInputCommandInteraction,
  Collection,
  CommandInteraction,
  GuildMember,
  Message,
  MessageApplicationCommandData,
  MessageContextMenuCommandInteraction,
  PermissionFlagsBits,
  PermissionResolvable,
  UserApplicationCommandData,
  UserContextMenuCommandInteraction,
} from 'discord.js';
import { Modules } from '../types';
import { client } from '../../index';

type Cache<D> = D extends false ? 'cached' : CacheType;

type CommandProps<N extends string, D extends boolean, T extends ApplicationCommandType | 'prefix'> =
  T extends ApplicationCommandType.ChatInput ? ChatInputApplicationCommandData & {
    name: N extends Lowercase<N> ? N : never;
    run(interaction: ChatInputCommandInteraction<Cache<D>>): void;
    autocomplete?(interaction: AutocompleteInteraction<Cache<D>>): void;
  } :
    T extends ApplicationCommandType.Message ? MessageApplicationCommandData & {
      run(interaction: MessageContextMenuCommandInteraction<Cache<D>>): void;
    } :
      T extends ApplicationCommandType.User ? UserApplicationCommandData & {
        run(interaction: UserContextMenuCommandInteraction<Cache<D>>): void;
      } :
        T extends 'prefix' ? {
          group?: Modules;
          name: N;
          description?: string;
          aliases?: string[];
          run(message: Message, args: string[]): void;
        } : never;

type CommandData<N extends string, D extends boolean, T extends ApplicationCommandType | 'prefix'> = {
  group?: Modules;
  name: N;
  dmPermission?: D;
  type: T;
  cooldown?: number;
  defaultMemberPermissions?: PermissionResolvable[];
  devOnly?: boolean;
} & CommandProps<N, D, T>;

export class Command<N extends string, D extends boolean, T extends ApplicationCommandType | 'prefix'> {
  public static list = new Collection<string, CommandData<any, any, any>>();
  
  constructor(private readonly data: CommandData<N, D, T>) {
    if (data.defaultMemberPermissions) {
      data.defaultMemberPermissions = (data.defaultMemberPermissions.map(perm => {
        return perm.toString();
      })) as PermissionResolvable[];
    }
    
    Command.list.set(data.name, data);
    
    if (data.type === 'prefix') {
      if ('aliases' in data && data.aliases) {
        for (const alias of data.aliases) {
          Command.list.set(alias, data);
        }
      }
    }
  }
  
  private static hasMemberPermissions(interaction: CommandInteraction | Message, requiredPermissions: PermissionResolvable[]) {
    if (!interaction.guild) return false;
    const member = interaction.member as GuildMember;
    if (!member) return false;
    return requiredPermissions.every(permission => member.permissions.has(permission));
  }
  
  private static isDeveloper(interaction: CommandInteraction | Message) {
    return `402707121348804608` === interaction.member.user.id;
  }
  
  public static async onSlashCommand(interaction: CommandInteraction) {
    const command = Command.list.get(interaction.commandName);
    if (command && command.type !== 'prefix') {
      if (command.devOnly && !Command.isDeveloper(interaction)) {
        await interaction.reply({
          content: 'Only for sou7e',
          ephemeral: true,
        });
        return;
      }
      if (command.defaultMemberPermissions && !Command.hasMemberPermissions(interaction, command.defaultMemberPermissions) && !Command.isDeveloper(interaction)) {
        await interaction.reply({
          content: 'Прав не накачал',
          ephemeral: true,
        });
        return;
      }
      (command.run as (interaction: CommandInteraction) => void)(interaction);
    }
  }
  
  public static onAutocomplete(interaction: AutocompleteInteraction) {
    const command = Command.list.get(interaction.commandName);
    if (command?.type !== ApplicationCommandType.ChatInput) return;
    if ('autocomplete' in command && command.autocomplete) {
      command.autocomplete(interaction);
    }
  }
  
  public static async onPrefixCommand(message: Message) {
    const config = { prefix: `$` };
    if (!config) return;
    if (!message.content.startsWith(config.prefix) || message.author.bot) return;
    
    const args = message.content.slice(config.prefix.length).trim().split(/ +/);
    const commandName = args.shift()?.toLowerCase();
    
    if (!commandName) return;
    //console.log(`${ message.member.user.tag } used ${ commandName }`, args);
    
    const command = Command.list.get(commandName);
    
    if (command.cooldown) {
      if (!client.cooldowns.get(command.name)) client.cooldowns.set(command.name, new Collection());
      const currentTime = Date.now();
      const cooldownUsers = client.cooldowns.get(command.name);
      const cooldownAmount = (command.cooldown);
      if (!(message.member as GuildMember).permissions.has(PermissionFlagsBits.Administrator)) {
        if (cooldownUsers.has(message.member.id)) {
          const expirationTime = cooldownUsers.get(message.member.id) + cooldownAmount;
          const timeLeft = (expirationTime - currentTime) / 1000;
          if (currentTime < expirationTime) {
            const cooldownMessage = timeLeft > 60 ?
              `${ Math.round(timeLeft / 60) } мин` :
              `${ Math.round(timeLeft) } сек`;
            return message.reply({
              content: `Слишком часто! Вы не можете использовать это ещё ${ cooldownMessage }`,
            });
          }
        }
        cooldownUsers.set(message.member.id, currentTime);
        setTimeout(() => cooldownUsers.delete(message.member.id), cooldownAmount);
      }
    }
    
    if (command && command.type === 'prefix') {
      if (command.devOnly && !Command.isDeveloper(message)) {
        return;
      }
      // if ((command.clientPermissions && !Command.hasClientPermissions(message, command.clientPermissions)) || !Command.isDeveloper(message)) {
      //   await message.reply('The bot lacks the required permissions to execute this command.');
      //   return;
      // }
      (command.run as (message: Message, args: string[]) => void)(message, args);
    }
  }
  
  public static logCommands() {
    Command.list.forEach(({ name }) => {
      console.log(`Command :: 🦖 ${ name } loaded!`);
    });
  }
}