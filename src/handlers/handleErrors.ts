import { Core } from '../core/client';

export async function handleErrors(client: Core) {
  client.on('error', async (err) => {
    console.error(err);
  });
  
  process.on('unhandledRejection', (err, promise) => {
    console.error(err, 'Unhandled Rejection at Promise', promise);
  });
  
  process.on('uncaughtException', (err) => {
    console.error(err, 'Uncaught Exception thrown');
  });
  
  process.on('uncaughtExceptionMonitor', (err, origin) => {
    console.error('Uncaught Exception Monitor', err);
  });
  console.log(`Errors :: ⚠️ handler ready!`);
}
