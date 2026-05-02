import { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
}

export const PageHeader = ({ eyebrow, title, description, align = "center" }: PageHeaderProps) => (
  <section className={`container-editorial pt-24 pb-16 ${align === "center" ? "text-center" : ""}`}>
    {eyebrow && <div className="eyebrow mb-6">{eyebrow}</div>}
    <h1 className={`headline-serif text-5xl md:text-7xl text-balance mb-6 ${align === "center" ? "max-w-4xl mx-auto" : "max-w-4xl"}`}>
      {title}
    </h1>
    {description && (
      <p className={`text-muted-foreground text-lg font-light max-w-2xl ${align === "center" ? "mx-auto" : ""}`}>
        {description}
      </p>
    )}
  </section>
);
