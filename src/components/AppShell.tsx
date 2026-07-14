import Link from "next/link";
import type { ReactNode } from "react";

export function AppShell({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link href="/" className="brand-mark">
          TailorCV
        </Link>
        <nav className="app-nav">
          <Link href="/profile">Profile</Link>
          <Link href="/job">Job</Link>
          <Link href="/documents">Documents</Link>
        </nav>
      </header>
      <main className="app-main">
        <div className="page-intro">
          <h1>{title}</h1>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {children}
      </main>
    </div>
  );
}
