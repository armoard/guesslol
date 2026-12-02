export async function request(action, body, method = body ? 'POST' : 'GET') {
  const response = await fetch('/api/round/' + action, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || result.message || 'Request failed. Please try again.');
  return result.data;
}
