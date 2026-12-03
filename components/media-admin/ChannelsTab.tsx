"use client";

import { useState } from "react";
import type { Channels } from "@/lib/media/types";
import { saveChannels } from "@/lib/media/admin-api";
import { useMedia } from "@/components/media/MediaDataProvider";
import { normalizeHttpUrl } from "@/lib/media/video";
import { Button, Card, Field, TextInput } from "./ui";
import { useSave } from "./useSave";

export default function ChannelsTab() {
  const { channels: remote } = useMedia();
  const [form, setForm] = useState<Channels>(remote);
  const { run, busy: saving } = useSave();
  const [synced, setSynced] = useState(remote);
  if (synced !== remote) {
    setSynced(remote);
    setForm(remote);
  }

  const bad = (u: string) => (u && !normalizeHttpUrl(u) ? "El enlace no es válido." : "");

  return (
    <div className="mx-auto max-w-2xl">
      <Card
        title="Canales oficiales"
        description="Estos enlaces se muestran como botones en la página de Media y sirven de respaldo para el botón En vivo cuando no hay un enlace de video."
      >
        <div className="space-y-5">
          <Field label="Canal de YouTube" warning={bad(form.youtubeChannelUrl)}>
            <TextInput
              value={form.youtubeChannelUrl}
              onChange={(e) => setForm({ ...form, youtubeChannelUrl: e.target.value })}
              placeholder="https://www.youtube.com/@tucanal"
              inputMode="url"
            />
          </Field>

          <Field label="Página de Facebook" warning={bad(form.facebookPageUrl)}>
            <TextInput
              value={form.facebookPageUrl}
              onChange={(e) => setForm({ ...form, facebookPageUrl: e.target.value })}
              placeholder="https://www.facebook.com/..."
              inputMode="url"
            />
          </Field>

          <div className="flex justify-end pt-2">
            <Button onClick={() => run(() => saveChannels(form))} loading={saving}>
              Guardar cambios
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
