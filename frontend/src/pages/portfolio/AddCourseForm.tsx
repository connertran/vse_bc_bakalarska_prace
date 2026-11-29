import { useState, type FormEvent } from "react";
import API from "../../API/api";
import type { CourseSearchResult } from "../../API/types";

type AddCourseFormProps = {
  userId: number;
  course: CourseSearchResult;
  onAdded: () => void;
};

const STATUS_OPTIONS = ["Studying", "Completed"];
const CONFIDENCE_OPTIONS = [1, 2, 3, 4, 5];

function AddCourseForm({ userId, course, onAdded }: AddCourseFormProps) {
  const [courseStatus, setCourseStatus] = useState(STATUS_OPTIONS[0]);
  const [confidence, setConfidence] = useState(3);
  const [favTopics, setFavTopics] = useState("");
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const favTopicsTrim = favTopics.trim();

    try {
      await API.addCourseToUser({
        // Postgres BIGINT ids arrive as strings ("2"), but the backend schema wants integers
        user_id: Number(userId),
        course_id: Number(course.id),
        course_status: courseStatus,
        confidence_in_explaining: confidence,
        ...(favTopicsTrim && { fav_topics: favTopicsTrim }),
        notification_enabled: isNotificationEnabled,
      });
      onAdded();
    } catch (err) {
      setError(Array.isArray(err) ? err.join(", ") : "Request failed");
      setIsSubmitting(false);
    }
  }

  return (
    <form className="add-course-form" onSubmit={handleSubmit}>
      <div className="add-course-item add-course-selected">
        <strong>{course.name}</strong>
        <span>
          {course.course_code}
          {course.description && ` - ${course.description}`}
        </span>
      </div>

      <label>
        Status
        <select
          value={courseStatus}
          onChange={(e) => setCourseStatus(e.target.value)}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      <label>
        Confidence in explaining (1 = low, 5 = high)
        <select
          value={confidence}
          onChange={(e) => setConfidence(Number(e.target.value))}
        >
          {CONFIDENCE_OPTIONS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </label>

      <label>
        Favourite topics (optional)
        <input
          type="text"
          value={favTopics}
          onChange={(e) => setFavTopics(e.target.value)}
          maxLength={255}
          placeholder="e.g. recursion, graphs"
        />
      </label>

      <label className="add-course-form-checkbox">
        <input
          type="checkbox"
          checked={isNotificationEnabled}
          onChange={(e) => setIsNotificationEnabled(e.target.checked)}
        />
        Enable notifications
      </label>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Adding..." : "Add course"}
      </button>
    </form>
  );
}

export default AddCourseForm;
