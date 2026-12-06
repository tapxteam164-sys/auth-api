import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { ageFrom, delay, formatDate, formatMonth, formatNaira, greeting } from "../lib";

export default function Welcome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  if (!user) return null;

  async function onLogout() {
    setLeaving(true);
    await logout();
    navigate("/login", { replace: true });
  }

  const firstName = user.fullName.trim().split(/\s+/)[0];

  const rows: { label: string; value: string | null; note?: string }[] = [
    { label: "Full name", value: user.fullName },
    { label: "Email", value: user.email },
    {
      label: "Date of birth",
      value: user.dateOfBirth ? formatDate(user.dateOfBirth) : null,
      note: user.dateOfBirth ? `${ageFrom(user.dateOfBirth)} years old` : undefined,
    },
    { label: "School", value: user.school },
    { label: "Work", value: user.occupation },
    { label: "Income", value: user.income !== null ? formatNaira(user.income) : null },
    { label: "Member since", value: formatMonth(user.createdAt) },
  ];

  return (
    <div className="page">
      <header className="topbar">
        <span className="wordmark wordmark-dark">Tech Pro</span>
        <div className="topbar-right">
          <span className="topbar-email">{user.email}</span>
          <button className="btn btn-outline btn-small" onClick={onLogout} disabled={leaving}>
            {leaving ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </header>

      <main className="welcome">
        <p className="eyebrow rise" style={delay(0)}>
          {greeting()}
        </p>
        <h1 className="rise" style={delay(1)}>
          Welcome, {firstName}.
        </h1>
        <p className="welcome-lead rise" style={delay(2)}>
          This is what we have saved for your account.
        </p>

        <dl className="details">
          {rows.map((row, i) => (
            <div className="row rise" style={delay(i + 3)} key={row.label}>
              <dt>{row.label}</dt>
              <dd>
                {row.value ? (
                  <>
                    {row.value}
                    {row.note && <span className="note">{row.note}</span>}
                  </>
                ) : (
                  <span className="empty">Not added</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </main>
    </div>
  );
}
