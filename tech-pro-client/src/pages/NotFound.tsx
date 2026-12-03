import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="not-found">
      <p className="eyebrow">Error 404</p>
      <h1>This page does not exist.</h1>
      <p>
        <Link to="/">Go back to Tech Pro</Link>
      </p>
    </div>
  );
}
