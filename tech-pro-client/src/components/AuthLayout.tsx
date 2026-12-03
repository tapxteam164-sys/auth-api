import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { delay } from "../lib";

interface AuthLayoutProps {
  heading: string;
  text: string;
  children: ReactNode;
}

export function AuthLayout({ heading, text, children }: AuthLayoutProps) {
  return (
    <div className="auth">
      <aside className="panel">
        <Link to="/" className="wordmark">
          Tech Pro
        </Link>

        <div className="panel-body">
          <span className="panel-rule" />
          <h1 className="rise" style={delay(2)}>
            {heading}
          </h1>
          <p className="rise" style={delay(4)}>
            {text}
          </p>
        </div>

        <p className="panel-foot">
          &copy; {new Date().getFullYear()} Tech Pro. Built by Oyedemi Abdulsamad Abiola.
        </p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
