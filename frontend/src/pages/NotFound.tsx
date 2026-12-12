import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="desk-design">
      <section className="reading heading">
        <p className="kicker">404</p>
        <h1>Page not found.</h1>
        <Link className="sample-builder" to="/">Return to Application Desk</Link>
      </section>
    </main>
  );
}
