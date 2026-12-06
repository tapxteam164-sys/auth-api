import { api } from "../api";

// Plain links, not buttons: the browser must visit the backend address,
// which then sends the user to Google or GitHub.
export function OAuthButtons() {
  return (
    <>
      <div className="or">
        <span>or</span>
      </div>
      <div className="oauth">
        <a className="btn btn-outline" href={api.oauthUrl("google")}>
          Continue with Google
        </a>
        <a className="btn btn-outline" href={api.oauthUrl("github")}>
          Continue with GitHub
        </a>
      </div>
    </>
  );
}
