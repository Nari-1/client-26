import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="min-h-[80vh] flex items-center justify-center text-center container-editorial">
    <div>
      <div className="font-serif text-primary text-[10rem] leading-none tabular-nums">404</div>
      <div className="eyebrow mb-6">Page Not Found</div>
      <p className="text-muted-foreground mb-10 max-w-md mx-auto font-light">
        The page you're looking for has wrapped, broken set, or never existed.
      </p>
      <Link
        to="/"
        className="inline-block bg-primary text-primary-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors"
      >
        Back to home
      </Link>
    </div>
  </section>
);

export default NotFound;
