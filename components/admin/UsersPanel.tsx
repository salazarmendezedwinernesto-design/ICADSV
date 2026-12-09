"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound, Loader2, Trash2, UserPlus } from "lucide-react";
import { PAGES, type PageId } from "@/lib/content/registry";
import { ROLE_LABEL, type Role, type UserProfile } from "@/lib/auth/access";
import { createUser, listProfiles, removeProfile, saveProfile, sendReset } from "@/lib/content/admin-api";
import { friendlyError } from "@/components/media-admin/useSave";
import { Button, Card, Field, SelectInput, Switch, TextInput, useToast } from "@/components/media-admin/ui";

function authError(e: unknown): string {
  const code = (e as { code?: string }).code ?? "";
  if (code.includes("weak-password")) return "La contraseña debe tener al menos 10 caracteres.";
  if (code.includes("invalid-email")) return "El correo no es válido.";
  if (code.includes("operation-not-allowed"))
    return "Activa “Correo y contraseña” en Firebase Authentication.";
  return friendlyError(e);
}

function randomPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(10));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

function PagePicker({ value, onChange }: { value: PageId[]; onChange: (v: PageId[]) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {PAGES.map((p) => {
        const on = value.includes(p.id);
        return (
          <label
            key={p.id}
            className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors ${
              on ? "border-[#2979D6] bg-[#2979D6]/10 text-white" : "border-white/10 text-white/60 hover:border-white/30"
            }`}
          >
            <input
              type="checkbox"
              checked={on}
              onChange={() => onChange(on ? value.filter((x) => x !== p.id) : [...value, p.id])}
              className="h-4 w-4 accent-[#2979D6]"
            />
            {p.label}
          </label>
        );
      })}
    </div>
  );
}

function RoleSelect({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  return (
    <SelectInput value={value} onChange={(e) => onChange(e.target.value as Role)}>
      {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
        <option key={r} value={r}>{ROLE_LABEL[r]}</option>
      ))}
    </SelectInput>
  );
}

// Para cuentas que ya existen en Firebase (por ejemplo la del pastor) pero todavia
// no tienen permisos en el panel: solo se les asigna el perfil, sin tocar su contrasena.
function GrantAccess({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("pastor");
  const [pages, setPages] = useState<PageId[]>([]);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (role === "ministry" && pages.length === 0) {
      toast("Marca al menos una página para esta persona.", "error");
      return;
    }
    setBusy(true);
    try {
      await saveProfile({
        email: email.trim().toLowerCase(),
        name,
        role,
        pages,
        active: true,
        createdAt: Date.now(),
      });
      toast(`Listo: ${email.trim().toLowerCase()} ya tiene acceso. Que recargue /admin.`, "ok");
      setEmail(""); setName(""); setPages([]); setRole("pastor");
      onDone();
    } catch (err) {
      toast(authError(err), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title="Dar acceso a una cuenta que ya existe"
      description="Úsalo cuando la persona ya puede iniciar sesión (por ejemplo, el pastor) pero el panel le dice “Sin acceso”."
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Correo de la cuenta">
            <TextInput type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pastor@gmail.com" />
          </Field>
          <Field label="Nombre (opcional)">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Pastor" />
          </Field>
          <Field label="Tipo de acceso">
            <RoleSelect value={role} onChange={setRole} />
          </Field>
        </div>
        {role === "ministry" ? (
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-[2px] text-white/60">Páginas que podrá editar</span>
            <PagePicker value={pages} onChange={setPages} />
          </div>
        ) : (
          <p className="text-sm text-white/50">Este tipo de acceso edita todas las páginas y administra usuarios.</p>
        )}
        <Button type="submit" loading={busy}><UserPlus className="h-4 w-4" /> Dar acceso</Button>
      </form>
    </Card>
  );
}

function NewUser({ onCreated }: { onCreated: () => void }) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("ministry");
  const [pages, setPages] = useState<PageId[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ email: string; password: string; existing: boolean } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (role === "ministry" && pages.length === 0) {
      toast("Marca al menos una página para esta persona.", "error");
      return;
    }
    setBusy(true);
    try {
      const r = await createUser({ email, password, name, role, pages });
      setDone({ email: email.trim().toLowerCase(), password, existing: r === "existing" });
      setEmail(""); setName(""); setPassword(""); setPages([]); setRole("ministry");
      onCreated();
    } catch (err) {
      toast(authError(err), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Agregar usuario" description="Crea el acceso de un encargado. Después entrégale su correo y contraseña.">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Correo">
            <TextInput type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="misiones@gmail.com" />
          </Field>
          <Field label="Nombre (opcional)">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Encargado de Misiones" />
          </Field>
          <Field label="Contraseña inicial" hint="Mínimo 6 caracteres. La persona puede cambiarla con “Olvidé mi contraseña”.">
            <div className="flex gap-2">
              <TextInput required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} />
              <Button type="button" variant="ghost" onClick={() => setPassword(randomPassword())} className="shrink-0 px-4">
                Generar
              </Button>
            </div>
          </Field>
          <Field label="Tipo de acceso">
            <RoleSelect value={role} onChange={setRole} />
          </Field>
        </div>
        {role === "ministry" ? (
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-[2px] text-white/60">Páginas que podrá editar</span>
            <PagePicker value={pages} onChange={setPages} />
          </div>
        ) : (
          <p className="text-sm text-white/50">Este tipo de acceso edita todas las páginas y administra usuarios.</p>
        )}
        <Button type="submit" loading={busy}><UserPlus className="h-4 w-4" /> Crear usuario</Button>
      </form>

      {done && (
        <div className="mt-5 rounded-lg border border-emerald-500/30 bg-emerald-950/40 p-4 text-sm text-emerald-100">
          {done.existing ? (
            <p>Ese correo ya tenía cuenta. Se guardaron sus permisos y le enviamos un correo para que elija una contraseña nueva.</p>
          ) : (
            <>
              <p className="font-semibold">Usuario creado. Entrega estos datos (esta contraseña no se vuelve a mostrar):</p>
              <p className="mt-2 break-all font-mono">{done.email}<br />{done.password}</p>
            </>
          )}
        </div>
      )}
    </Card>
  );
}

function UserRow({ u, isSelf, onChanged }: { u: UserProfile; isSelf: boolean; onChanged: () => void }) {
  const toast = useToast();
  const [draft, setDraft] = useState(u);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(u);

  async function run(fn: () => Promise<void>, ok: string) {
    setBusy(true);
    try {
      await fn();
      toast(ok, "ok");
      onChanged();
    } catch (e) {
      toast(authError(e), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{u.name || u.email}</p>
          <p className="truncate text-xs text-white/50">{u.email}{isSelf && " · eres tú"}</p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/70">
          {u.active ? ROLE_LABEL[u.role] : "Sin acceso"}
        </span>
      </div>

      <div className="mt-5 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nombre">
            <TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </Field>
          <Field label="Tipo de acceso">
            <RoleSelect value={draft.role} onChange={(role) => setDraft({ ...draft, role })} />
          </Field>
        </div>
        {draft.role === "ministry" && (
          <PagePicker value={draft.pages} onChange={(pages) => setDraft({ ...draft, pages })} />
        )}
        <Switch
          checked={draft.active}
          onChange={(active) => !isSelf && setDraft({ ...draft, active })}
          label="Acceso activo"
          description={isSelf ? "No puedes desactivar tu propia cuenta." : "Si lo apagas, la persona deja de poder editar."}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" loading={busy} disabled={!dirty} onClick={() => run(() => saveProfile(draft), "Permisos guardados")}>
            Guardar
          </Button>
          <Button type="button" variant="ghost" disabled={busy} onClick={() => run(() => sendReset(u.email), "Correo para cambiar contraseña enviado")}>
            <KeyRound className="h-4 w-4" /> Restablecer contraseña
          </Button>
          {!isSelf && (
            <Button
              type="button"
              variant="danger"
              disabled={busy}
              onClick={() => {
                if (confirm(`¿Quitar el acceso de ${u.email}?`)) run(() => removeProfile(u.email), "Acceso eliminado");
              }}
            >
              <Trash2 className="h-4 w-4" /> Quitar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function UsersPanel({ selfEmail }: { selfEmail: string }) {
  const toast = useToast();
  const [users, setUsers] = useState<UserProfile[] | null>(null);

  const load = useCallback(() => {
    listProfiles().then(setUsers).catch((e) => {
      toast(friendlyError(e), "error");
      setUsers([]);
    });
  }, [toast]);
  useEffect(load, [load]);

  return (
    <div className="space-y-6">
      <GrantAccess onDone={load} />
      <NewUser onCreated={load} />
      <Card title="Usuarios con acceso" description="Cada encargado solo ve y edita las páginas que le marques.">
        {users === null ? (
          <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-white/40" /></div>
        ) : users.length === 0 ? (
          <p className="text-sm text-white/50">Todavía no hay usuarios.</p>
        ) : (
          <div className="space-y-4">
            {users.map((u) => (
              <UserRow key={u.email + JSON.stringify(u)} u={u} isSelf={u.email === selfEmail.toLowerCase()} onChanged={load} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
