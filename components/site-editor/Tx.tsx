"use client";

import { useEditState } from "@/lib/content/editState";
import type { ContentT } from "@/lib/content/hooks";
import { Editable } from "./Editable";
import { useEditApi } from "./editContext";

// Muestra un texto del sitio. Para visitantes es solo el texto (con su formato,
// si alguien se lo puso); para quien edita, el texto se escribe directamente en
// la pagina y se le puede dar formato.
export function Tx({ t, k }: { t: ContentT; k: string }) {
  const edit = useEditState();
  const api = useEditApi();
  const pageId = t.pageId;

  if (!api || !pageId || !edit.active || !edit.allowed.has(pageId)) {
    const html = t.richHtml(k);
    return html ? <span className="icad-rich" dangerouslySetInnerHTML={{ __html: html }} /> : <>{t(k)}</>;
  }

  const fullKey = `${t.ns}.${k}`;
  const original = t.original(k);
  return (
    <Editable
      value={t.raw(k) ?? original}
      placeholder={original}
      // En parrafos largos, Enter agrega un parrafo nuevo.
      multiline={original.length > 60}
      onChange={(v) => {
        api.update(pageId, (d) => {
          const texts = { ...d.texts };
          if (v.trim() === "" || v === original) delete texts[fullKey];
          else texts[fullKey] = v;
          return { ...d, texts };
        });
      }}
    />
  );
}
