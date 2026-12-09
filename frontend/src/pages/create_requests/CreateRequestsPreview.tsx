import type { CourseSearchResult, UserProfile } from "../../API/types";

type CreateRequestsPreviewProps = {
  user: UserProfile | null;
  course: CourseSearchResult | null;
  title: string;
  description: string;
  urgency: string;
  budget: string;
  deadline: Date | null;
};

function CreateRequestsPreview({
  user,
  course,
  title,
  description,
  urgency,
  budget,
  deadline,
}: CreateRequestsPreviewProps) {
  return (
    <section className="cr-card cr-preview" aria-label="Request preview">
      <h2>Request preview</h2>

      <div className="cr-preview-user">
        {user?.profile_pic ? (
          <img className="cr-preview-avatar" src={user.profile_pic} alt="" />
        ) : (
          <span className="cr-preview-avatar cr-preview-avatar-fallback" />
        )}
        <div>
          <strong>{user?.name ?? "Your name"}</strong>
          <span>
            {course ? `${course.course_code} - ${course.name}` : "No course"}
          </span>
        </div>
      </div>

      <hr />

      <div className="cr-preview-row">
        <h3>{title.trim() || "Request title"}</h3>
        <span className="cr-hint">
          {deadline
            ? `Respond by ${deadline.toLocaleString([], {
                dateStyle: "medium",
                timeStyle: "short",
              })}`
            : "Response deadline"}
        </span>
      </div>

      <p className="cr-preview-description">
        {description.trim() || "Request description"}
      </p>

      <div className="cr-preview-tags">
        {urgency && (
          <span className={`cr-tag cr-tag-${urgency}`}>{urgency}</span>
        )}
        <span className="cr-tag">{budget ? `${budget} CZK` : "No budget"}</span>
      </div>
    </section>
  );
}

export default CreateRequestsPreview;
