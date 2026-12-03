import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../api";
import { useAuth } from "../AuthContext";
import { AuthLayout } from "../components/AuthLayout";
import { Field } from "../components/Field";
import { OAuthButtons } from "../components/OAuthButtons";
import { delay, isEmail } from "../lib";
import type { FieldErrors, RegisterInput } from "../types";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  dateOfBirth: "",
  school: "",
  occupation: "",
  income: "",
};

type FormState = typeof emptyForm;

const stepOneFields = ["fullName", "email", "password"];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const update = (key: keyof FormState) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function checkStepOne(): FieldErrors {
    const found: FieldErrors = {};
    if (form.fullName.trim().length < 2) found.fullName = "Enter your full name.";
    if (!isEmail(form.email)) found.email = "Enter a valid email address.";
    if (form.password.length < 8) {
      found.password = "Use at least 8 characters.";
    } else if (new TextEncoder().encode(form.password).length > 72) {
      found.password = "That password is too long. Use 72 characters or fewer.";
    }
    return found;
  }

  function checkStepTwo(): FieldErrors {
    const found: FieldErrors = {};
    if (form.dateOfBirth && form.dateOfBirth > today) {
      found.dateOfBirth = "Date of birth cannot be in the future.";
    }
    if (form.income !== "") {
      const value = Number(form.income);
      if (!Number.isInteger(value) || value < 0 || value > 2147483647) {
        found.income = "Enter a whole number, like 150000.";
      }
    }
    return found;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");

    if (step === 1) {
      const found = checkStepOne();
      setErrors(found);
      if (Object.keys(found).length === 0) setStep(2);
      return;
    }

    const found = checkStepTwo();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // Send only what the person filled in.
    const input: RegisterInput = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
    };
    if (form.dateOfBirth) input.dateOfBirth = form.dateOfBirth;
    if (form.school.trim()) input.school = form.school.trim();
    if (form.occupation.trim()) input.occupation = form.occupation.trim();
    if (form.income !== "") input.income = Number(form.income);

    setBusy(true);
    try {
      await register(input);
      navigate("/welcome", { replace: true });
    } catch (err) {
      setBusy(false);

      if (!(err instanceof ApiError)) {
        setFormError("Something went wrong. Try again.");
        return;
      }

      // 409 means this email already has an account.
      if (err.status === 409) {
        setErrors({ email: err.message });
        setStep(1);
        return;
      }

      setErrors(err.fields);
      if (Object.keys(err.fields).some((name) => stepOneFields.includes(name))) setStep(1);
      if (Object.keys(err.fields).length === 0) setFormError(err.message);
    }
  }

  return (
    <AuthLayout
      heading="Create your account."
      text="It takes two short steps. Your password is never saved as plain text."
    >
      <h2 className="rise" style={delay(0)}>
        Create account
      </h2>
      <p className="lead rise" style={delay(1)}>
        Already registered? <Link to="/login">Sign in</Link>
      </p>

      <div className="steps rise" style={delay(2)}>
        <span className="steps-text">Step {step} of 2</span>
        <span className="progress">
          <span className="progress-fill" style={{ width: step === 1 ? "50%" : "100%" }} />
        </span>
      </div>

      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}

      <form onSubmit={onSubmit} noValidate>
        {step === 1 ? (
          <div className="step-body" key="one">
            <Field
              label="Full name"
              name="fullName"
              autoComplete="name"
              value={form.fullName}
              onChange={update("fullName")}
              error={errors.fullName}
            />
            <Field
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              error={errors.email}
            />
            <Field
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={update("password")}
              error={errors.password}
              hint="At least 8 characters."
            />
            <button className="btn btn-solid" type="submit">
              Continue
            </button>
          </div>
        ) : (
          <div className="step-body" key="two">
            <Field
              label="Date of birth"
              name="dateOfBirth"
              type="date"
              max={today}
              autoComplete="bday"
              value={form.dateOfBirth}
              onChange={update("dateOfBirth")}
              error={errors.dateOfBirth}
              optional
            />
            <Field
              label="School"
              name="school"
              value={form.school}
              onChange={update("school")}
              error={errors.school}
              optional
            />
            <Field
              label="Work"
              name="occupation"
              value={form.occupation}
              onChange={update("occupation")}
              error={errors.occupation}
              optional
            />
            <Field
              label="Income in naira"
              name="income"
              type="number"
              inputMode="numeric"
              min={0}
              value={form.income}
              onChange={update("income")}
              error={errors.income}
              hint="Only you will see this."
              optional
            />
            <div className="actions">
              <button className="btn btn-ghost" type="button" onClick={() => setStep(1)}>
                Back
              </button>
              <button className="btn btn-solid" type="submit" disabled={busy}>
                {busy ? "Creating..." : "Create account"}
              </button>
            </div>
          </div>
        )}
      </form>

      {step === 1 && <OAuthButtons />}
    </AuthLayout>
  );
}
