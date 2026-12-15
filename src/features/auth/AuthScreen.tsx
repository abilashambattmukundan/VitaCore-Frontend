import { Activity, HeartPulse, ShieldCheck } from "lucide-react";
import type { AuthContextValue } from "./auth-context";
import "./auth.css";

export function AuthScreen({ auth }: { auth: AuthContextValue }) {
  const busy = auth.status === "initializing" || auth.status === "loading-identity";
  const title = auth.status === "unconfigured" ? "Connect your identity provider" : auth.status === "error" ? "We couldn't verify your access" : "Welcome to VitaCore";
  const description = auth.status === "unconfigured"
    ? "Configure the Microsoft Entra SPA client, tenant and API scope before signing in."
    : auth.status === "error"
      ? "VitaCore could not load your verified organization membership. Contact your administrator if you have not been provisioned."
      : busy ? "Verifying your secure session and organization access…" : "Sign in with your organization's secure identity to continue.";
  return <main className="auth-screen"><section className="auth-card">
    <div className="auth-brand"><div className="auth-brand-mark"><HeartPulse size={24}/></div><div><strong>HuNova VitaCore</strong><small>HEALTHCARE INTELLIGENCE PLATFORM</small></div></div>
    <div className="eyebrow"><ShieldCheck size={14}/> SECURE ORGANIZATION ACCESS</div>
    <h1>{title}</h1><p>{description}</p>
    {auth.error && <div className="auth-alert" role="alert">{auth.error}</div>}
    {auth.status === "unconfigured"
      ? <div className="auth-alert">Required: VITE_ENTRA_CLIENT_ID, VITE_ENTRA_TENANT_ID and VITE_ENTRA_API_SCOPE. No demo or bypass login is provided.</div>
      : busy ? <button className="auth-primary" disabled><Activity size={15}/> {auth.status === "initializing" ? "Initializing…" : "Verifying access…"}</button>
      : auth.status === "error" ? <><button className="auth-primary" onClick={() => void auth.retryIdentity()}>Retry verification</button>{auth.account && <button className="auth-secondary" onClick={() => void auth.signOut()}>Sign out and switch account</button>}</>
      : <button className="auth-primary" onClick={() => void auth.signIn()}>Sign in with Microsoft Entra</button>}
    <div className="auth-footnote">Access is resolved from your verified identity, organization membership, role permissions and branch grants. Email addresses and browser-selected organization IDs do not grant access.</div>
  </section></main>;
}
