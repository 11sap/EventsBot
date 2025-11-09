import {
  CacheType,
  Collection,
  ComponentType,
  GuildMember,
  Interaction,
  MessageComponentInteraction,
  PermissionFlagsBits,
} from 'discord.js';
import { getCustomIdParams } from '../utils';
import { client } from '../../index';

type MessageComponentType = Exclude<ComponentType, ComponentType.TextInput>

type ComponentInteraction<T, C extends CacheType> =
  T extends ComponentType.ActionRow ? MessageComponentInteraction<C> :
    Extract<Interaction<C>, { componentType: T }>

type ComponentData<I extends string, T, D extends number, C extends CacheType = CacheType> = {
  customId: I; type: T; cooldown?: D; cache?: C;
  run(interaction: ComponentInteraction<T, C>, params: Record<string, any>): void
}

export class Component<I extends string, T extends MessageComponentType, D extends number, C extends CacheType> {
  private static list = new Collection<ComponentType, Collection<string, ComponentData<any, any, any, any>>>();
  
  constructor(data: ComponentData<I, T, D, C>) {
    const components = Component.list.get(data.type) ?? new Collection();
    components.set(data.customId, data);
    Component.list.set(data.type, components);
  }
  
  public static async onComponent(interaction: MessageComponentInteraction) {
    const { customId, componentType } = interaction;
    //console.log(customId);
    const components = Component.list.get(componentType) ?? Component.list.get(ComponentType.ActionRow);
    
    const findComponent = async (components: Collection<string, ComponentData<any, any, any, any>> | undefined, type: ComponentType) => {
      if (!components) return;
      const component = components.get(customId) || components.find(data =>
        !!getCustomIdParams(data.customId, customId),
      );
      
      if (component) {
        if (component.cooldown) {
          if (!client.cooldowns.get(component.customId)) client.cooldowns.set(component.customId, new Collection());
          const currentTime = Date.now();
          const cooldownUsers = client.cooldowns.get(component.customId);
          const cooldownAmount = (component.cooldown);
          if (!(interaction.member as GuildMember).permissions.has(PermissionFlagsBits.Administrator)) {
            if (cooldownUsers.has(interaction.user.id)) {
              const expirationTime = cooldownUsers.get(interaction.user.id) + cooldownAmount;
              const timeLeft = (expirationTime - currentTime) / 1000;
              if (currentTime < expirationTime) {
                const cooldownMessage = timeLeft > 60 ?
                  `${ Math.round(timeLeft / 60) } мин` :
                  `${ Math.round(timeLeft) } сек`;
                return interaction.reply({
                  content: `Слишком часто! Вы не можете использовать это ещё ${ cooldownMessage }`,
                  ephemeral: true,
                });
              }
            }
            cooldownUsers.set(interaction.user.id, currentTime);
            setTimeout(() => cooldownUsers.delete(interaction.user.id), cooldownAmount);
          }
        }
        
        const params = component.customId === customId ? null : getCustomIdParams(component.customId, customId);
        component.run(interaction as never, params as never);
        return;
      }
      
      if (type !== ComponentType.ActionRow) {
        await findComponent(Component.list.get(ComponentType.ActionRow), ComponentType.ActionRow);
      }
    };
    await findComponent(components, componentType);
  }
  
  public static logComponents() {
    const names = new Map(
      Object.entries(ComponentType)
        .filter(Boolean)
        .map(e => [+e[0], e[1]]),
    );
    
    for (const components of Component.list.values()) {
      for (const { customId, type } of components.values()) {
        console.log(`Components :: ${ names.get(type) } : 💾 ${ customId } loaded!`);
      }
    }
  }
}