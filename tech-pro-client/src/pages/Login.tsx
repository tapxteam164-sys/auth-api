import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ApiError } from "../api";
import { useAuth } from "../AuthContext";
import { AuthLayout } from "../components/AuthLayout";
import { Field } from "../components/Field";
import { OAuthButtons } from "../components/OAuthButtons";
import { delay, isEmail } from "../lib";
import type { FieldErrors } from "../types";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  // The backend sends us back here with ?error=... if Google or GitHub login fails.
  const [formError, setFormError] = useState(params.get("error") ?? "");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");

    const found: FieldErrors = {};
    if (!isEmail(email)) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate("/welcome", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setFormError(Object.keys(err.fields).length > 0 ? "" : err.message);
      } else {
        setFormError("Something went wrong. Try again.");
      }
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      heading="Welcome back."
      text="Sign in to see your profile and the details we have saved for you."
    >
      <h2 className="rise" style={delay(0)}>
        Sign in
      </h2>
      <p className="lead rise" style={delay(1)}>
        New here? <Link to="/register">Create an account</Link>
      </p>

      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}

      <form onSubmit={onSubmit} noValidate>
        <div className="rise" style={delay(2)}>
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
        </div>
        <div className="rise" style={delay(3)}>
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
        </div>

        <div className="rise" style={delay(4)}>
          <button className="btn btn-solid" type="submit" disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>

      <div className="rise" style={delay(5)}>
        <OAuthButtons />
      </div>
    </AuthLayout>
  );
}
