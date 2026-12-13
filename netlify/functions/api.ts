import serverless from 'serverless-http';
import { createApiApp } from '../../server/app.ts';

const app = createApiApp();
const baseHandler = serverless(app, {
  binary: ['image/png', 'image/jpeg', 'image/webp'],
});

interface NetlifyProxyEvent {
  path?: string;
  [key: string]: unknown;
}

export const handler = async (event: NetlifyProxyEvent, context: Record<string, unknown>) => {
  if (event.path && event.path.startsWith('/.netlify/functions/api')) {
    const suffix = event.path.slice('/.netlify/functions/api'.length);
    event.path = `/api${suffix.startsWith('/') ? suffix : `/${suffix}`}`;
  }
  return baseHandler(event, context);
};
