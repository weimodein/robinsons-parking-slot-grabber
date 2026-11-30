import { useCallback, useEffect, useState } from 'react';
import { api, getUser } from '../api.js';
import Header from '../components/Header.jsx';
import { Card, CardTitle, Field, Button, StatusBar, inputClass } from '../components/ui.jsx';
import { UsersIcon } from '../components/icons.jsx';

const EMPTY_ADD = { username: '', fullName: '', password: '' };
const actionClass = 'text-[13px] text-ink-2 hover:text-ink';

// Admin: staff accounts. Spec: specs/M7-admin-pages.md
export default function AdminStaff() {
  const user = getUser();
  const [staff, setStaff] = useState([]);
  const [add, setAdd] = useState(EMPTY_ADD);
  const [editing, setEditing] = useState(null); // { staff, focus: 'fullName' | 'password' } or null
  const [edit, setEdit] = useState({ fullName: '', password: '' });
  const [status, setStatus] = useState({ message: '', kind: 'success' });

  const say = (message, kind = 'success') => setStatus({ message, kind });

  const load = useCallback(async () => {
    try {
      setStaff(await api('/admin/staff'));
    } catch (e) {
      say(e.message, 'error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addStaff(e) {
    e.preventDefault();
    try {
      const created = await api('/admin/staff', { method: 'POST', body: add });
      setAdd(EMPTY_ADD);
      say(`Staff ${created.username} added.`);
      load();
    } catch (err) {
      say(err.message, 'error');
    }
  }

  // Edit and Reset password share one form; only the focused field differs.
  function startEdit(s, focus) {
    setEditing({ staff: s, focus });
    setEdit({ fullName: s.fullName, password: '' });
  }

  async function save(e) {
    e.preventDefault();
    const body = { fullName: edit.fullName };
    if (edit.password !== '') body.password = edit.password; // blank = keep the current password
    try {
      const updated = await api(`/admin/staff/${editing.staff.id}`, { method: 'PUT', body });
      setEditing(null);
      say(edit.password !== '' ? `Password reset for ${updated.username}.` : `Staff ${updated.username} updated.`);
      load();
    } catch (err) {
      say(err.message, 'error');
    }
  }

  async function setActive(s, isActive) {
    try {
      await api(`/admin/staff/${s.id}`, { method: 'PUT', body: { isActive } });
      say(`${s.username} ${isActive ? 'activated' : 'deactivated'}.`);
      load();
    } catch (err) {
      say(err.message, 'error');
    }
  }

  async function remove(s) {
    try {
      const result = await api(`/admin/staff/${s.id}`, { method: 'DELETE' }); // null on 204 (deleted)
      if (editing?.staff.id === s.id) setEditing(null);
      say(result?.deactivated ? 'Staff has ticket history, so the account was deactivated instead.' : `Staff ${s.username} deleted.`);
      load();
    } catch (err) {
      say(err.message, 'error');
    }
  }

  return (
    <div className="min-h-screen bg-bg font-sans text-ink">
      <Header user={user} tabs />
      <main className="grid grid-cols-12 gap-6 px-8 py-6">
        <div className="col-span-12 flex flex-col gap-6 lg:col-span-8">
          <Card className="flex-1">
            <CardTitle title="Staff accounts" subtitle="Add, edit, or deactivate staff." icon={<UsersIcon className="size-6" />} meta={`${staff.length} staff`} />
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-ink-3">
                  <th className="pb-2 font-medium">Username</th>
                  <th className="pb-2 font-medium">Full Name</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Created</th>
                  <th className="pb-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.id} className="h-[52px] border-t border-divider">
                    <td className="font-medium">{s.username}</td>
                    <td>{s.fullName}</td>
                    <td>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.isActive ? 'bg-success-dot/10 text-success' : 'bg-divider text-ink-2'}`}
                      >
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-ink-2">{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        <button type="button" className={actionClass} onClick={() => startEdit(s, 'fullName')}>Edit</button>
                        <button type="button" className={actionClass} onClick={() => startEdit(s, 'password')}>Reset password</button>
                        <button type="button" className={actionClass} onClick={() => setActive(s, !s.isActive)}>
                          {s.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button type="button" className="text-[13px] text-danger" onClick={() => remove(s)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        <div className="col-span-12 flex flex-col gap-6 lg:col-span-4">
          {editing ? (
            <Card className="flex-1">
              <CardTitle title={`Edit ${editing.staff.username}`} subtitle="Change the name or password." icon={<UsersIcon className="size-6" />} />
              {/* key remounts the form so autoFocus lands on the right field for Edit vs Reset password */}
              <form key={`${editing.staff.id}-${editing.focus}`} noValidate className="flex flex-col gap-4" onSubmit={save}>
                <Field label="Full Name">
                  <input
                    className={inputClass}
                    autoFocus={editing.focus === 'fullName'}
                    value={edit.fullName}
                    onChange={(e) => setEdit({ ...edit, fullName: e.target.value })}
                  />
                </Field>
                <Field label="New password (leave blank to keep)">
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="new-password"
                    autoFocus={editing.focus === 'password'}
                    value={edit.password}
                    onChange={(e) => setEdit({ ...edit, password: e.target.value })}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                  <Button type="submit">Save</Button>
                </div>
              </form>
            </Card>
          ) : (
            <Card className="flex-1">
              <CardTitle title="Add staff" subtitle="Create a new staff login." icon={<UsersIcon className="size-6" />} />
              <form noValidate className="flex flex-col gap-4" onSubmit={addStaff}>
                <Field label="Username">
                  <input className={inputClass} autoComplete="off" value={add.username} onChange={(e) => setAdd({ ...add, username: e.target.value })} />
                </Field>
                <Field label="Full Name">
                  <input className={inputClass} autoComplete="off" value={add.fullName} onChange={(e) => setAdd({ ...add, fullName: e.target.value })} />
                </Field>
                <Field label="Password (at least 6 characters)">
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="new-password"
                    value={add.password}
                    onChange={(e) => setAdd({ ...add, password: e.target.value })}
                  />
                </Field>
                <Button type="submit" className="w-full">Add staff</Button>
              </form>
            </Card>
          )}
        </div>

        <StatusBar message={status.message} kind={status.kind} />
      </main>
    </div>
  );
}
