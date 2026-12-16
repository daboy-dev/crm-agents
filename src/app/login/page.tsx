import type { Metadata } from "next";
import { LoginForm, type DemoCredentials } from "./login-form";

export const metadata: Metadata = { title: "Iniciar sesión · crm-agents" };

/**
 * D51: with PUBLIC_DEMO_LOGIN=1 the page shows the demo credentials, so
 * anyone can try the panel after one deliberate step.
 */
function demoCredentials(): DemoCredentials | null {
  const user = process.env.DEMO_USER;
  const password = process.env.DEMO_PASSWORD;
  if (process.env.PUBLIC_DEMO_LOGIN !== "1" || !user || !password) return null;
  return { user, password };
}

export default function LoginPage() {
  const demo = demoCredentials();
  return (
    <main className="login">
      <h1>crm-agents</h1>
      <p className="muted">Inicia sesión con el usuario de demo.</p>
      <LoginForm demo={demo} />
    </main>
  );
}
