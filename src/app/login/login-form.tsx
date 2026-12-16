"use client";

import { useActionState, useEffect, useRef } from "react";
import { HONEYPOT_FIELD, RENDERED_AT_FIELD } from "@/server/bot-fields";
import { login, type LoginState } from "./actions";

export type DemoCredentials = { user: string; password: string };

const initialState: LoginState = { error: null, user: "" };

export function LoginForm({ demo }: { demo: DemoCredentials | null }) {
  const [state, action, pending] = useActionState(login, initialState);
  const userRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  // Set after hydration: the page is prerendered, so a server timestamp
  // would be the build time (D51).
  // React resets the form after each submission, so the time goes in at
  // submit instead of in a hidden input.
  const hydratedAt = useRef(0);
  useEffect(() => {
    hydratedAt.current = Date.now();
  }, []);

  function submit(formData: FormData) {
    formData.set(RENDERED_AT_FIELD, String(hydratedAt.current));
    action(formData);
  }

  function fillDemo() {
    if (!demo || !userRef.current || !passwordRef.current) return;
    userRef.current.value = demo.user;
    passwordRef.current.value = demo.password;
    passwordRef.current.focus();
  }

  return (
    <>
      {demo && (
        <section className="demo-access" data-testid="demo-access">
          <p>
            <strong>Acceso de prueba</strong>
          </p>
          <p>
            Usuario <code data-testid="demo-user">{demo.user}</code> ·
            Contraseña <code data-testid="demo-password">{demo.password}</code>
          </p>
          <button
            type="button"
            className="secondary"
            onClick={fillDemo}
            data-testid="demo-fill"
          >
            Rellenar credenciales
          </button>
        </section>
      )}
      <form action={submit} className="stack" data-testid="login-form">
        <label className="field">
          <span>Usuario</span>
          <input
            ref={userRef}
            name="user"
            autoComplete="username"
            defaultValue={state.user}
            required
            data-testid="field-user"
          />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input
            ref={passwordRef}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="field-password"
          />
        </label>
        {/* Honeypot (D51): hidden from people and screen readers. */}
        <div className="honeypot" aria-hidden="true">
          <label>
            Web
            <input
              name={HONEYPOT_FIELD}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              defaultValue=""
            />
          </label>
        </div>
        {state.error && (
          <p role="alert" className="error" data-testid="login-error">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} data-testid="login-submit">
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </>
  );
}
