import type { ReactNode } from "react";

type CreateRequestsSectionProps = {
  step: number;
  title: string;
  children: ReactNode;
};

// numbered card wrapping one part of the form
function CreateRequestsSection({
  step,
  title,
  children,
}: CreateRequestsSectionProps) {
  return (
    <section className="cr-card">
      <h2>
        <span className="cr-step">{step}</span>
        {title}
      </h2>
      <div className="cr-section-body">{children}</div>
    </section>
  );
}

export default CreateRequestsSection;
