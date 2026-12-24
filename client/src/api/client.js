export async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login') {
      window.dispatchEvent(new Event('unauthorized'));
    }
    const details = data.details?.map((d) => `${d.path.join('.')}: ${d.message}`).join(', ');
    throw new Error(details || data.error || 'Request failed');
  }
  return data;
}