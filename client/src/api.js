// fetch wrapper that adds the token. Spec: specs/M4-authentication.md

// TODO (M4):
// export async function api(path, { method = 'GET', body } = {}) {
//   const token = localStorage.getItem('token');
//   const res = await fetch(`/api${path}`, {
//     method,
//     headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
//     body: body && JSON.stringify(body),
//   });
//   const data = res.status === 204 ? null : await res.json();
//   if (res.status === 401 || (res.status === 403 && data?.error === 'This account is deactivated.')) {
//     localStorage.clear();
//     window.location.href = '/login';
//   }
//   if (!res.ok) throw new Error(data?.error || 'Request failed');
//   return data;
// }

export async function api() {
  throw new Error('TODO (M4): implement api()');
}
