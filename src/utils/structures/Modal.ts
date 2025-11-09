import {
  CacheType,
  Collection,
  GuildMember,
  ModalMessageModalSubmitInteraction,
  ModalSubmitInteraction,
  PermissionFlagsBits,
} from 'discord.js';
import { getCustomIdParams } from '../utils';
import { client } from '../../index';

type GetInteraction<C extends CacheType = CacheType, M extends boolean = boolean> =
  M extends true ? ModalMessageModalSubmitInteraction<C> : ModalSubmitInteraction<C>;

type ModalData<I extends string, D extends number, C extends CacheType = CacheType, M extends boolean = boolean> = {
  customId: I; cache?: C; cooldown?: D; isFromMessage?: M;
  run(interaction: GetInteraction<C, M>, params: Record<string, any>): void;
};

export class Modal<I extends string, D extends number, C extends CacheType = CacheType, M extends boolean = boolean> {
  private static list = new Collection<string, ModalData<any, any, any, any>>();
  
  constructor(data: ModalData<I, D, C, M>) {
    Modal.list.set(data.customId, data);
  }
  
  public static onModal(interaction: ModalSubmitInteraction) {
    const modal =
      Modal.list.get(interaction.customId) || Modal.list.find(data =>
        !!getCustomIdParams(data.customId, interaction.customId));
    
    if (modal) {
      if (modal.cooldown) {
        if (!client.cooldowns.get(modal.customId)) client.cooldowns.set(modal.customId, new Collection());
        const currentTime = Date.now();
        const cooldownUsers = client.cooldowns.get(modal.customId);
        const cooldownAmount = (modal.cooldown);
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
    }
    
    const params = modal.customId === interaction.customId ? null : getCustomIdParams(modal.customId, interaction.customId);
    modal.run(interaction, params as never);
  }
  
  public static logs() {
    Modal.list.forEach(({ customId }) => {
      console.log(`Modals :: 📗 ${ customId } loaded!`);
    });
  }
}