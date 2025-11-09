import axios from 'axios';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

export class UserGuilds {
  public token: string;
  
  constructor(token: string) {
    this.token = token;
  }
  
  async getUserGuilds(id: string) {
    const result = await axios.get(`https://discord.com/api/v9/users/${ id }/profile?with_mutual_guilds=true&with_mutual_friends=false&with_mutual_friends_count=false`, {
      headers: {
        Authorization: this.token,
        'Content-Type': `application/json`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) discord/1.0.9028 Chrome/91.0.4472.164 Electron/13.4.0 Safari/537.36',
      },
    });
    return result.data.mutual_guilds.map((info) => info.id);
  }
  
  private async getGuildRoles(guildId: string) {
    const result = await axios.get(`https://discord.com/api/v9/guilds/${ guildId }`, {
      headers: {
        Authorization: this.token,
        'Content-Type': `application/json`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) discord/1.0.9028 Chrome/91.0.4472.164 Electron/13.4.0 Safari/537.36',
      },
    });
    return [result.data.name, result.data.roles.sort((a, b) => b.position - a.position)];
  }
  
  private async getUserGuildRoles(guildId: string, userId: string) {
    const [guild, guildRoles] = await this.getGuildRoles(guildId);
    const result = await axios.get(`https://discord.com/api/v9/guilds/${ guildId }/members/${ userId }`, {
      headers: {
        Authorization: this.token,
        'Content-Type': `application/json`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) discord/1.0.9028 Chrome/91.0.4472.164 Electron/13.4.0 Safari/537.36',
      },
    });
    const userRoles = result.data.roles;
    
    return [guild, guildRoles.filter(obj1 => userRoles.some(obj2 => obj1.id === obj2))];
  }
  
  async check(userId: string) {
    const guilds = await this.getUserGuilds(userId);
    if (!guilds) {
      return new EmbedBuilder()
        .setTitle(` `)
        .setDescription(`Нет информации о других серверах.`);
    }
    let desc = '';
    for (const guild of guilds) {
      const [guildName, userRoles] = await this.getUserGuildRoles(guild, userId);
      const userRolesNames = userRoles.map(role => {
        const permValue = BigInt(role.permissions);
        const havePerms =
          (permValue & BigInt(PermissionFlagsBits.Administrator)) !== BigInt(0) ||
          (permValue & BigInt(PermissionFlagsBits.ManageMessages)) !== BigInt(0) ||
          (permValue & BigInt(PermissionFlagsBits.ManageRoles)) !== BigInt(0) ||
          (permValue & BigInt(PermissionFlagsBits.KickMembers)) !== BigInt(0) ||
          (permValue & BigInt(PermissionFlagsBits.BanMembers)) !== BigInt(0) ||
          (permValue & BigInt(PermissionFlagsBits.ManageChannels)) !== BigInt(0) ||
          (permValue & BigInt(PermissionFlagsBits.MuteMembers)) !== BigInt(0) ||
          (permValue & BigInt(PermissionFlagsBits.ManageNicknames)) !== BigInt(0);
        const name = role.name.replace(/[\u200B-\u200D\uFEFF\u3164\u2800\u200E\u200F\u17B5\u2066\u2067\u115F\u202B]|^$/g, '๑');
        return havePerms ? `__\`${ name }\`__` : `\`${ name }\``;
      });
      
      if (userRolesNames.length <= 0) continue;
      
      desc += `**${ guildName.slice(0, 14) }**: ${ userRolesNames.slice(0, 10).join(', ') }\n`;
    }
    
    
    return new EmbedBuilder()
      .setTitle(` `)
      .setDescription(`> Роли пользователя <@${ userId }>\n\n` + desc);
  }
}