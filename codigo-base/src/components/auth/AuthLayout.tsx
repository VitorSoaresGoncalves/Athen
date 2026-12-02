import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import "./AuthLayout.css";

interface AuthLayoutProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export default function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <header className="auth-card__header">
          <Link to="/" className="auth-brand" aria-label="Athen — página inicial">
            <img src="/Athen.png" alt="" width={36} height={36} />
            <span>athen</span>
          </Link>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </header>
        {children}
      </div>
    </main>
  );
}
