import { renderToReadableStream } from 'react-dom/server';
import SiteRouter from './SiteRouter.jsx';

export async function render(pathname) {
  const stream = await renderToReadableStream(<SiteRouter pathname={pathname} />, {
    onError(error) { throw error; },
  });
  await stream.allReady;
  return new Response(stream).text();
}
