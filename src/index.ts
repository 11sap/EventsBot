import { handleErrors } from './handlers/handleErrors';
import { Core } from './core/client';
import { config } from 'dotenv';
import { handleEvents } from './handlers/handleEvents';
import { handleInteractions } from './handlers/handleInteractions';
import { config as cfg } from './config';
import { customChanges } from './utils/utils';

config();

export const client = new Core();

export const startBot = async () => {
  await handleErrors(client);
  await handleEvents(client);
  await handleInteractions(client);
  await customChanges(client);
  
  await client.login(cfg.token);
};

setTimeout(async () => {
  await startBot();
}, 2000);