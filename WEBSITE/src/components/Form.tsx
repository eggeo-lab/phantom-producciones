"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CONTACT, type PackId } from "@/data/site";
import type { Dictionary } from "@/i18n";
import { BASE_PATH, FORM_LIVE, FORMSPREE_ENDPOINT, SITE_ENV } from "@/lib/env";
import { PACK_EVENT } from "./PackLink";
import { Arrow } from "./ui";

type Field = "name" | "email" | "demo" | "message";
type Status = "idle" | "sending" | "done" | "send" | "network";
const PACKS: PackId[] = ["winslow", "swan", "phantom", "custom"];
const isPack = (v: string | null): v is PackId => PACKS.includes(v as PackId);

const isUrl = (v: string) => { try { return /^https?:$/.test(new URL(v).protocol) && v.includes("."); } catch { return false; } };

function validate(data: FormData, e: Dictionary["contact"]["errors"]) {
  const get = (k: string) => String(data.get(k) ?? "").trim(), out: Partial<Record<Field, string>> = {};
  if (get("name").length < 2) out.name = e.name;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(get("email"))) out.email = e.email;
  if (get("demo") && !isUrl(get("demo"))) out.demo = e.demo;
  if (get("message").length < 3) out.message = e.message;
  return out;
}

export function Form({ t }: { t: Dictionary }) {
  const c = t.contact;
  const form = useRef<HTMLFormElement>(null), done = useRef<HTMLHeadingElement>(null), born = useRef(0);
  const [pack, setPack] = useState<PackId>("custom");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    born.current = Date.now();
    const q = new URLSearchParams(location.search).get("pack");
    const id = isPack(q) ? window.setTimeout(() => setPack(q)) : 0;
    const on = (e: Event) => setPack((e as CustomEvent<PackId>).detail);
    window.addEventListener(PACK_EVENT, on);
    return () => { clearTimeout(id); window.removeEventListener(PACK_EVENT, on); };
  }, []);
  useEffect(() => { if (status === "done") done.current?.focus(); }, [status]);

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const el = ev.currentTarget, data = new FormData(el), found = validate(data, c.errors);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { setStatus("idle"); el.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
    setStatus("sending");

    if (!FORM_LIVE) {
      // Modo de prueba: valida y muestra los estados, sin ninguna petición de red.
      const want = new URLSearchParams(location.search).get("formtest");
      await new Promise((r) => setTimeout(r, 900));
      setStatus(want === "error" ? "send" : want === "offline" ? "network" : "done");
      return;
    }
    // Trampa para bots: campo oculto completo o envío en menos de 3 segundos.
    if (data.get("_gotcha") || Date.now() - born.current < 3000) { setStatus("send"); return; }
    data.set("_subject", `Phantom web: ${String(data.get("name")).trim()} (${c.services[pack]})`);
    data.set("idioma", t.lang); data.set("origen", `web-${SITE_ENV}`); data.set("pagina", location.origin + location.pathname);
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
      setStatus(res.ok ? "done" : "send");
    } catch { setStatus("network"); }
  }

  if (status === "done")
    return (
      <div id="formulario" className="form form--done" role="status">
        <h3 ref={done} tabIndex={-1}>{FORM_LIVE ? c.success.title : c.test.successTitle}</h3>
        <p>{FORM_LIVE ? c.success.text : c.test.successText}</p>
        <button type="button" className="btn btn--paper" onClick={() => { setStatus("idle"); setErrors({}); born.current = Date.now(); }}><span>{c.success.again}</span></button>
      </div>
    );

  const field = (name: string, label: string, o: { type?: string; auto?: string; hint?: string; req?: boolean; area?: boolean; mode?: "email" | "tel" | "url" } = {}) => {
    const err = errors[name as Field], desc = [o.hint && `${name}-hint`, err && `${name}-err`].filter(Boolean).join(" ") || undefined;
    const props = { id: `f-${name}`, name, required: o.req, "aria-invalid": err ? true : undefined, "aria-describedby": desc, onInput: () => err && setErrors({ ...errors, [name]: undefined }) };
    return (
      <div className={`field field--${name}`}>
        <label htmlFor={`f-${name}`}>{label}{!o.req && <small> ({c.optional})</small>}</label>
        {o.area ? <textarea {...props} rows={name === "message" ? 4 : 2} /> : <input {...props} type={o.type ?? "text"} autoComplete={o.auto} inputMode={o.mode} />}
        {o.hint && <p className="field__hint" id={`${name}-hint`}>{o.hint}</p>}
        {err && <p className="field__err" id={`${name}-err`}>{err}</p>}
      </div>
    );
  };

  const f = c.fields;
  return (
    <form ref={form} id="formulario" className="form" onSubmit={submit} noValidate aria-labelledby="form-title">
      {!FORM_LIVE && <p className="form__test"><b>{c.test.badge}</b> {c.test.text}</p>}
      <div className="form__intro"><h3 id="form-title">{c.start}</h3><p>{c.startText}</p></div>
      <div className="form__grid">
        {field("name", f.name, { req: true, auto: "name" })}
        {field("email", f.email, { req: true, type: "email", auto: "email", mode: "email" })}
        {field("whatsapp", f.whatsapp, { type: "tel", auto: "tel", mode: "tel" })}
        {field("location", f.location, { auto: "address-level2" })}
        <fieldset className="field field--service">
          <legend>{f.service}</legend>
          <div className="picks">
            {PACKS.map((p) => <label key={p}><input type="radio" name="service" value={p} checked={pack === p} onChange={() => setPack(p)} /><span>{c.services[p]}</span></label>)}
          </div>
        </fieldset>
        {field("message", f.message, { req: true, area: true })}
        {field("demo", f.demo, { type: "url", mode: "url", hint: f.demoHint })}
        {field("references", f.refs)}
        {field("gear", f.gear, { area: true, hint: f.gearHint })}
      </div>
      <div className="trap" aria-hidden="true"><label>No completar<input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="form__end">
        <button type="submit" className="btn btn--ink btn--lg" disabled={status === "sending"}><span>{status === "sending" ? c.sending : c.submit}</span><Arrow /></button>
        <p className="form__note">{c.note} {c.privacy} <a href={`${BASE_PATH}/${t.lang}/${t.privacy.slug}/`}>{c.privacyLink}</a>.</p>
      </div>
      <div role="alert" className="form__alert">
        {Object.values(errors).some(Boolean) && <p>{c.errors.summary}</p>}
        {(status === "send" || status === "network") && <p>{c.errors[status]} <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>}
      </div>
    </form>
  );
}
