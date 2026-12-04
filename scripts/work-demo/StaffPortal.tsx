// Original Kaaya StaffPortal with local dependencies and sample API transport.
'use client';
import { Link, Wordmark, formatINR, api } from './sample';
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';

type Staff = {
  id: string;
  name: string;
  email: string;
  role: 'OWNER' | 'MANAGER' | 'KITCHEN';
  active: boolean;
};
type Order = {
  id: string;
  number: number;
  status: string;
  held: boolean;
  total: number;
  note: string;
  createdAt: string;
  table: string;
  customer: { name: string; phoneLast4: string } | null;
  items: { name: string; qty: number; summary: string[] }[];
};
type Dish = {
  id: string;
  slug: string;
  name: string;
  basePrice: number;
  available: boolean;
  archivedAt: string | null;
  image: { src: string };
  categoryId: string;
  tagline: string;
  description: string;
  prepMinutes: number;
};
type Menu = { items: Dish[]; categories: { id: string; name: string }[] };
type Loyalty = {
  earnPointsPer100: number;
  expiryDays: number;
  tiers: { tier: string; minVisits: number; multiplierBps: number }[];
  frequencyBonuses: { visit: number; points: number }[];
  tierWindowDays: number;
  bonusWindowDays: number;
};
const names: Record<string, string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  PAID: 'Paid',
  ACCEPTED: 'Accepted',
  PREPARING: 'Preparing',
  READY: 'Ready',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};
const next: Record<string, string> = {
  PAID: 'ACCEPTED',
  ACCEPTED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'COMPLETED',
};
const actions: Record<string, string> = {
  PAID: 'Accept order',
  ACCEPTED: 'Start preparing',
  PREPARING: 'Mark ready',
  READY: 'Complete order',
};
const terminal = ['COMPLETED', 'CANCELLED', 'REFUNDED'];
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field-label">
      {label}
      {children}
    </label>
  );
}
export function StaffPortal() {
  const [staff, setStaff] = useState<Staff | null>(null),
    [loading, setLoading] = useState(true),
    [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState<Order[]>([]),
    [menu, setMenu] = useState<Menu>({ items: [], categories: [] }),
    [team, setTeam] = useState<Staff[]>([]),
    [loyalty, setLoyalty] = useState<Loyalty | null>(null);
  const [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [busy, setBusy] = useState(false),
    [filter, setFilter] = useState('active'),
    [query, setQuery] = useState('');
  const [edit, setEdit] = useState<Dish | 'new' | null>(null),
    [template, setTemplate] = useState('');
  useEffect(() => {
    void api<Staff | null>('/me')
      .then(setStaff)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  const refresh = useCallback(async () => {
    if (!staff) return;
    if (tab === 'orders') setOrders(await api<Order[]>('/orders'));
    if (tab === 'menu') setMenu(await api<Menu>('/menu'));
    if (tab === 'team' && staff.role === 'OWNER') setTeam(await api<Staff[]>('/team'));
    if (tab === 'loyalty' && staff.role !== 'KITCHEN') setLoyalty(await api<Loyalty>('/loyalty'));
  }, [staff, tab]);
  useEffect(() => {
    let live = true;
    const run = () => {
      if (live)
        void refresh().catch((e) => {
          if (live) setError(e.message);
        });
    };
    run();
    const t = setInterval(run, 8000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [refresh]);
  useEffect(() => {
    if (edit)
      document.getElementById('dish-editor')?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start',
      });
  }, [edit]);
  const act = async (path: string, method = 'POST', body?: unknown, message = 'Saved') => {
    if (busy) return false;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api(path, method, body);
      await refresh();
      setNotice(message);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please retry.');
      return false;
    } finally {
      setBusy(false);
    }
  };
  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      setStaff(await api<Staff>('/login', 'POST', { email: f.get('email'), password: f.get('password') }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  if (loading)
    return (
      <main className="staff-login">
        <Wordmark variant="compact" className="w-40" />
        <p role="status">Opening the staff portal…</p>
      </main>
    );
  if (!staff)
    return (
      <main className="staff-login">
        <Link href="/" aria-label="Kaaya menu">
          <Wordmark variant="compact" className="w-44" />
        </Link>
        <p className="staff-eyebrow">BEHIND THE COUNTER</p>
        <h1 className="font-display text-h1">A lovely service starts here.</h1>
        <p className="text-muted">Sign in with the account your owner created.</p>
        <form onSubmit={login} className="flex flex-col gap-5">
          <Field label="Work email">
            <input type="email" name="email" autoComplete="username" required />
          </Field>
          <Field label="Password">
            <input type="password" name="password" autoComplete="current-password" required />
          </Field>
          {error ? (
            <p role="alert" className="text-danger">
              {error}
            </p>
          ) : null}
          <button className="staff-primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in to Kaaya'}
          </button>
        </form>
        <Link href="/" className="text-small text-muted">
          ← Back to the customer menu
        </Link>
      </main>
    );
  const canManage = staff.role !== 'KITCHEN';
  const active = orders.filter((o) => !terminal.includes(o.status));
  const filtered = orders.filter((o) =>
    filter === 'active'
      ? !terminal.includes(o.status)
      : filter === 'held'
        ? o.held
        : filter === 'closed'
          ? terminal.includes(o.status)
          : o.status === filter,
  );
  const dishes = menu.items.filter((i) => i.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="staff-layout">
      <aside className="staff-sidebar">
        <Link href="/" aria-label="Customer menu">
          <Wordmark variant="compact" className="w-40" />
        </Link>
        <p className="staff-eyebrow">THE SERVICE ROOM</p>
        <nav aria-label="Staff sections">
          {[
            ['orders', 'Orders'],
            ['menu', 'Menu & designs'],
            ...(staff.role === 'OWNER' ? [['team', 'People & access']] : []),
            ...(canManage ? [['loyalty', 'Loyalty']] : []),
          ].map(([key, label]) => (
            <button
              key={key}
              aria-current={tab === key ? 'page' : undefined}
              onClick={() => {
                setTab(key!);
                setError('');
                setNotice('');
              }}
            >
              {label}
              {key === 'orders' ? <span>{active.length}</span> : null}
            </button>
          ))}
        </nav>
        <div className="staff-identity">
          <strong>{staff.name}</strong>
          <small>{staff.role.toLowerCase()}</small>
          <button
            onClick={async () => {
              try {
                await api('/logout', 'POST');
                setStaff(null);
                setOrders([]);
                setTeam([]);
              } catch (e) {
                setError((e as Error).message);
              }
            }}
            className="text-small"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="staff-main">
        <header className="staff-top">
          <div>
            <p className="staff-eyebrow">KAAYA · CAFÉ & KITCHEN</p>
            <h1 className="font-display text-h1">
              {tab === 'orders'
                ? 'At your service'
                : tab === 'menu'
                  ? 'Made for your menu'
                  : tab === 'team'
                    ? 'Your people, their place'
                    : 'A reason to return'}
            </h1>
          </div>
          <Link href="/" className="staff-secondary">
            View menu ↗
          </Link>
        </header>
        {error ? (
          <div role="alert" className="staff-alert">
            {error}
            <button
              onClick={() =>
                void refresh()
                  .then(() => setError(''))
                  .catch((e) => setError(e.message))
              }
            >
              Retry
            </button>
          </div>
        ) : null}
        {notice ? (
          <p role="status" className="mb-4 text-success">
            {notice}
          </p>
        ) : null}
        {tab === 'orders' ? (
          <>
            <div className="staff-stats">
              <div>
                <span>Open orders</span>
                <strong>{active.length}</strong>
              </div>
              <div>
                <span>Awaiting payment</span>
                <strong>{active.filter((o) => o.status === 'PENDING_PAYMENT').length}</strong>
              </div>
              <div>
                <span>Ready to serve</span>
                <strong>{active.filter((o) => o.status === 'READY').length}</strong>
              </div>
            </div>
            <div className="staff-filters" role="group" aria-label="Filter orders">
              {[
                ['active', 'In service'],
                ['PENDING_PAYMENT', 'Payment'],
                ['PREPARING', 'Kitchen'],
                ['READY', 'Ready'],
                ['held', 'On hold'],
                ['closed', 'Closed'],
              ].map(([key, label]) => (
                <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key!)}>
                  {label}
                </button>
              ))}
            </div>
            <p className="mb-4 text-caption text-muted">
              Updates every 8 seconds · Last 7 days, up to 200 orders
            </p>
            <div className="staff-orders">
              {filtered.map((o) => (
                <article key={o.id} className={`staff-order ${o.held ? 'is-held' : ''}`}>
                  <header>
                    <div>
                      <strong>#{String(o.number).padStart(3, '0')}</strong>
                      <span>{o.table}</span>
                    </div>
                    <span className="staff-status">{o.held ? 'On hold' : names[o.status]}</span>
                  </header>
                  <p className="text-caption text-muted">
                    {o.customer?.name ?? 'Guest'} · •••• {o.customer?.phoneLast4} ·{' '}
                    {new Date(o.createdAt).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <ul>
                    {o.items.map((i, n) => (
                      <li key={n}>
                        <b>{i.qty}×</b>
                        <div>
                          {i.name}
                          {i.summary.length ? <small>{i.summary.join(' · ')}</small> : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                  {o.note ? <p className="staff-note">Kitchen note: {o.note}</p> : null}
                  <div className="flex items-center justify-between">
                    <strong>{formatINR(o.total)}</strong>
                    <span className="text-caption text-muted">Counter payment</span>
                  </div>
                  <footer>
                    {o.status === 'PENDING_PAYMENT' && canManage ? (
                      <button
                        disabled={busy}
                        className="staff-primary"
                        onClick={() =>
                          void act(
                            `/orders/${o.id}/confirm-payment`,
                            'POST',
                            undefined,
                            'Payment confirmed. Loyalty points posted once.',
                          )
                        }
                      >
                        Confirm payment received
                      </button>
                    ) : null}
                    {next[o.status] ? (
                      <button
                        disabled={busy || o.held}
                        className="staff-primary"
                        onClick={() =>
                          void act(`/orders/${o.id}`, 'PATCH', { status: next[o.status] }, 'Order updated')
                        }
                      >
                        {actions[o.status]}
                      </button>
                    ) : null}
                    {!terminal.includes(o.status) ? (
                      <button
                        disabled={busy}
                        className="staff-secondary"
                        onClick={() =>
                          void act(
                            `/orders/${o.id}`,
                            'PATCH',
                            { held: !o.held },
                            o.held ? 'Order resumed' : 'Order held',
                          )
                        }
                      >
                        {o.held ? 'Resume' : 'Hold'}
                      </button>
                    ) : null}
                    {o.status === 'PENDING_PAYMENT' && canManage ? (
                      <button
                        disabled={busy}
                        className="staff-secondary"
                        onClick={() =>
                          void act(
                            `/orders/${o.id}`,
                            'PATCH',
                            { status: 'CANCELLED' },
                            'Unpaid order cancelled',
                          )
                        }
                      >
                        Cancel unpaid order
                      </button>
                    ) : null}
                  </footer>
                </article>
              ))}
            </div>
            {!filtered.length ? (
              <div className="staff-empty">Nothing waiting here. A little breathing room.</div>
            ) : null}
          </>
        ) : null}
        {tab === 'menu' ? (
          <>
            <div className="staff-toolbar">
              <Field label="Find a dish">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search the menu…"
                />
              </Field>
              {canManage ? (
                <button
                  className="staff-primary"
                  onClick={() => {
                    setEdit('new');
                    setTemplate(menu.items[0]?.id ?? '');
                  }}
                >
                  + Create from a food design
                </button>
              ) : null}
            </div>
            <p className="mb-6 text-small text-muted">
              Available dishes can be ordered. Paused dishes stay visible with ordering disabled. Hidden
              dishes leave the customer menu.
            </p>
            <div className="staff-menu-grid">
              {dishes.map((i) => (
                <article className="staff-dish" key={i.id}>
                  <img src={i.image.src} alt={i.name} width={160} height={160} />
                  <div>
                    <h2>{i.name}</h2>
                    <p>
                      {formatINR(i.basePrice)} base · {i.prepMinutes} min
                    </p>
                    <label className="field-label">
                      <span className="sr-only">Availability for {i.name}</span>
                      <select
                        value={i.archivedAt ? 'hidden' : i.available ? 'available' : 'paused'}
                        disabled={busy || (!canManage && !!i.archivedAt)}
                        onChange={(e) => void act(`/menu/${i.id}`, 'PATCH', { state: e.target.value })}
                      >
                        <option value="available">Available</option>
                        <option value="paused">Paused</option>
                        {canManage || i.archivedAt ? <option value="hidden">Hidden</option> : null}
                      </select>
                    </label>
                    {canManage ? (
                      <button
                        className="mt-2 text-small font-semibold text-accent"
                        onClick={() => setEdit(i)}
                      >
                        Edit dish →
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
            {edit ? (
              <div className="staff-editor" id="dish-editor">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-h2">{edit === 'new' ? 'Create a dish' : 'Edit dish'}</h2>
                  <button className="staff-secondary" onClick={() => setEdit(null)}>
                    Close editor
                  </button>
                </div>
                <form
                  key={edit === 'new' ? 'new' : edit.id}
                  className="staff-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    const body = {
                      name: String(f.get('name')),
                      basePrice: Math.round(Number(f.get('price')) * 100),
                      tagline: String(f.get('tagline')),
                      description: String(f.get('description')),
                    };
                    const saved = await act(
                      edit === 'new' ? '/menu' : `/menu/${edit.id}`,
                      edit === 'new' ? 'POST' : 'PATCH',
                      edit === 'new'
                        ? { ...body, templateId: template, categoryId: f.get('category') }
                        : body,
                      edit === 'new'
                        ? 'Dish created paused. Review it, then set it available.'
                        : 'Dish updated',
                    );
                    if (saved) setEdit(null);
                  }}
                >
                  {edit === 'new' ? (
                    <>
                      <Field label="Food design">
                        <select value={template} onChange={(e) => setTemplate(e.target.value)} required>
                          {menu.items.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Category">
                        <select name="category" required>
                          {menu.categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <p className="text-caption text-muted">
                        The design includes its ingredients and add-on choices. New dishes start paused for
                        review.
                      </p>
                    </>
                  ) : null}
                  <Field label="Dish name">
                    <input
                      name="name"
                      defaultValue={edit === 'new' ? '' : edit.name}
                      minLength={2}
                      maxLength={60}
                      required
                    />
                  </Field>
                  <Field label="Base price (₹)">
                    <input
                      type="number"
                      name="price"
                      min="0"
                      max="100000"
                      step="0.01"
                      defaultValue={edit === 'new' ? '' : edit.basePrice / 100}
                      required
                    />
                  </Field>
                  <Field label="Short description">
                    <input
                      name="tagline"
                      maxLength={90}
                      defaultValue={edit === 'new' ? '' : edit.tagline}
                      required
                    />
                  </Field>
                  <Field label="Description">
                    <textarea
                      name="description"
                      maxLength={400}
                      defaultValue={edit === 'new' ? '' : edit.description}
                      required
                    />
                  </Field>
                  <button className="staff-primary" disabled={busy}>
                    Save dish
                  </button>
                </form>
              </div>
            ) : null}
          </>
        ) : null}
        {tab === 'team' && staff.role === 'OWNER' ? (
          <>
            <p className="mb-6 text-muted">
              Owners manage access and loyalty. Managers manage orders, payments and dishes. Kitchen staff
              prepare orders and pause dishes.
            </p>
            <div className="staff-team">
              {team.map((s) => (
                <article key={s.id}>
                  <div>
                    <strong>{s.name}</strong>
                    <p>{s.email}</p>
                  </div>
                  <label className="field-label">
                    <span className="sr-only">Role for {s.name}</span>
                    <select
                      value={s.role}
                      disabled={busy || s.id === staff.id}
                      onChange={(e) => void act(`/team/${s.id}`, 'PATCH', { role: e.target.value })}
                    >
                      <option>OWNER</option>
                      <option>MANAGER</option>
                      <option>KITCHEN</option>
                    </select>
                  </label>
                  <button
                    className="staff-secondary"
                    disabled={busy || s.id === staff.id}
                    onClick={() => void act(`/team/${s.id}`, 'PATCH', { active: !s.active })}
                  >
                    {s.active ? 'Disable access' : 'Enable access'}
                  </button>
                </article>
              ))}
            </div>
            <section className="staff-editor">
              <h2 className="font-display text-h2">Welcome someone to the team</h2>
              <form
                className="staff-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget,
                    f = new FormData(form);
                  const saved = await act(
                    '/team',
                    'POST',
                    {
                      name: f.get('name'),
                      email: f.get('email'),
                      password: f.get('password'),
                      role: f.get('role'),
                    },
                    'Staff account created',
                  );
                  if (saved) form.reset();
                }}
              >
                <Field label="Name">
                  <input name="name" minLength={2} maxLength={80} required />
                </Field>
                <Field label="Email">
                  <input name="email" type="email" required autoComplete="off" />
                </Field>
                <Field label="Initial password (12+ characters)">
                  <input
                    name="password"
                    type="password"
                    minLength={12}
                    maxLength={128}
                    autoComplete="new-password"
                    required
                  />
                </Field>
                <Field label="Role">
                  <select name="role">
                    <option>KITCHEN</option>
                    <option>MANAGER</option>
                    <option>OWNER</option>
                  </select>
                </Field>
                <button className="staff-primary" disabled={busy}>
                  Create staff account
                </button>
              </form>
            </section>
          </>
        ) : null}
        {tab === 'loyalty' && loyalty ? (
          <>
            <section className="staff-editor">
              <h2 className="font-display text-h2">Every visit means a little more.</h2>
              <p className="my-4 text-muted">
                Points post after confirmed payment. Only one visit per guest per day counts toward frequency
                rewards.
              </p>
              <div className="staff-stats">
                {loyalty.tiers.map((t) => (
                  <div key={t.tier}>
                    <span>{t.tier.toLowerCase()}</span>
                    <strong>{t.multiplierBps / 10000}×</strong>
                    <small>
                      {t.minVisits}+ visits in {loyalty.tierWindowDays} days
                    </small>
                  </div>
                ))}
              </div>
              <p className="my-5 text-small">
                Visit bonuses in {loyalty.bonusWindowDays} days:{' '}
                {loyalty.frequencyBonuses.map((b) => `${b.points} points on visit ${b.visit}`).join(' · ')}
              </p>
              <form
                className="staff-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  await act(
                    '/loyalty',
                    'POST',
                    { earnPointsPer100: Number(f.get('points')), expiryDays: Number(f.get('expiry')) },
                    'New loyalty rule saved for future payments',
                  );
                }}
              >
                <Field label="Points per ₹100">
                  <input
                    name="points"
                    type="number"
                    min="0"
                    max="100"
                    defaultValue={loyalty.earnPointsPer100}
                    required
                    disabled={staff.role !== 'OWNER'}
                  />
                </Field>
                <Field label="Points validity (days)">
                  <input
                    name="expiry"
                    type="number"
                    min="1"
                    max="730"
                    defaultValue={loyalty.expiryDays}
                    required
                    disabled={staff.role !== 'OWNER'}
                  />
                </Field>
                {staff.role === 'OWNER' ? (
                  <button className="staff-primary" disabled={busy}>
                    Save loyalty rule
                  </button>
                ) : null}
              </form>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
