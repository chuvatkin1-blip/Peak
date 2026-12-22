const backend = 'https://peak-fatsecret.chuvatkin1.workers.dev';
const routes = new Set(['/oauth/start', '/oauth/callback', '/v1/diary']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!routes.has(url.pathname)) return env.ASSETS.fetch(request);
    if (!['GET', 'OPTIONS'].includes(request.method)) {
      return new Response('Method not allowed', { status: 405 });
    }
    const headers = new Headers();
    const authorization = request.headers.get('Authorization');
    const cookie = (request.headers.get('Cookie') || '').split(';')
      .map(value => value.trim()).find(value => value.startsWith('__Host-peak_oauth='));
    if (authorization) headers.set('Authorization', authorization);
    if (cookie) headers.set('Cookie', cookie);
    headers.set('Origin', url.origin);
    return fetch(backend + url.pathname + url.search, {
      method: request.method, headers, redirect: 'manual'
    });
  }
};
