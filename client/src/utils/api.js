function getHeaders(extra = {}) {
  const user = JSON.parse(localStorage.getItem('sdb_user') || 'null');
  return {
    'Content-Type': 'application/json',
    ...(user?._id ? { 'X-User-Id': user._id } : {}),
    ...extra,
  };
}

export async function apiFetch(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { ...getHeaders(), ...(options.headers || {}) },
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed'), { data });
  return data;
}
