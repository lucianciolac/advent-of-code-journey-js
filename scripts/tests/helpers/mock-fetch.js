const { MOCK_STATUS = '200' } = process.env;

globalThis.fetch = async (url, { headers }) => {
  if (MOCK_STATUS === 'offline') {
    throw new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } });
  }
  if (MOCK_STATUS === 'interrupted') {
    const error = new TypeError('terminated', { cause: { code: 'UND_ERR_SOCKET' } });
    return { ok: true, text: () => Promise.reject(error) };
  }

  const request = `${url}\n${headers.Cookie}\n${headers['User-Agent']}\n`;
  return new Response(request, { status: Number(MOCK_STATUS) });
};
