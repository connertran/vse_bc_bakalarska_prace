import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router";
import API from "../../API/api";
import type { CourseSearchResult, UserProfile } from "../../API/types";
import getCurrentUserId from "../../auth/getCurrentUserId";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import CreateRequestsCourseSearch from "./CreateRequestsCourseSearch";
import CreateRequestsPreview from "./CreateRequestsPreview";
import CreateRequestsSection from "./CreateRequestsSection";
import CreateRequestsTips from "./CreateRequestsTips";
import { getTodayInputValue, toDeadlineDate } from "./timeFormatHelpers";
import "./CreateRequests.css";

const URGENCY_OPTIONS = [
  { value: "", label: "Not specified" },
  { value: "low", label: "Low - no rush" },
  { value: "medium", label: "Medium - within a few days" },
  { value: "high", label: "High - as soon as possible" },
];

const MAX_TEXT_LENGTH = 255;

type HelpRequestFormValues = {
  course: CourseSearchResult | null;
  title: string;
  description: string;
  urgency: string;
  budget: string;
  deadlineDate: string;
  deadlineTime: string;
};

const INITIAL_FORM_VALUES: HelpRequestFormValues = {
  course: null,
  title: "",
  description: "",
  urgency: "",
  budget: "",
  deadlineDate: "",
  deadlineTime: "",
};

function CreateRequests() {
  const navigate = useNavigate();
  const userId = API.token ? getCurrentUserId() : null;

  const [user, setUser] = useState<UserProfile | null>(null);
  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    const id = userId;
    let isCurrent = true;

    async function loadUser() {
      try {
        const profile = await API.getUser(id);
        if (isCurrent) setUser(profile);
      } catch (err) {
        console.error("Failed to load the user:", err);
      }
    }

    loadUser();
    return () => {
      isCurrent = false;
    };
  }, [userId]);

  const {
    course,
    title,
    description,
    urgency,
    budget,
    deadlineDate,
    deadlineTime,
  } = formValues;
  const deadline = toDeadlineDate(deadlineDate, deadlineTime);

  // form value change handler
  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setFormValues((values) => ({ ...values, [name]: value }));
  }

  function handleCourseSelect(selectedCourse: CourseSearchResult | null) {
    setFormValues((values) => ({ ...values, course: selectedCourse }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    // quick validation for frontend "friendly" errors messages
    // so we dont have to wait for the backend validation, backend errors messages are too detailed for the users
    if (!userId) return setError("You need to be logged in.");
    if (!course) return setError("Please select a course.");
    if (!deadline) return setError("Please set the response deadline.");
    if (deadline.getTime() <= Date.now())
      return setError("The deadline must be in the future.");

    setIsSubmitting(true);
    try {
      await API.createHelpRequest({
        user_id: Number(userId),
        course_id: Number(course.id),
        title: title.trim(),
        description: description.trim(),
        deadline: deadline.toISOString(),
        ...(urgency && { urgency }),
        ...(budget && { budget: Number(budget) }),
      });
      navigate("/my-requests");
    } catch (err) {
      setError(Array.isArray(err) ? err.join(", ") : "Request failed");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="cr-page">
      {/* authentication check */}
      <LoggedInStatusRedirection />
      <header className="cr-header">
        <h1>Create a help request</h1>
        <p>
          Tell helpers what are you struggling with. Pick a course, describe the
          problem and set when you need help.
        </p>
      </header>

      <div className="cr-layout">
        <form className="cr-form" onSubmit={handleSubmit}>
          <CreateRequestsSection step={1} title="Course selection">
            <CreateRequestsCourseSearch
              selectedCourse={course}
              onSelect={handleCourseSelect}
            />
          </CreateRequestsSection>

          <CreateRequestsSection step={2} title="Problem description">
            <label>
              Problem title
              <input
                type="text"
                name="title"
                value={title}
                onChange={handleChange}
                maxLength={MAX_TEXT_LENGTH}
                placeholder="e.g. Can't understand SQL joins"
                required
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={description}
                onChange={handleChange}
                maxLength={MAX_TEXT_LENGTH}
                rows={5}
                placeholder="What do you need help with?"
                required
              />
              <span className="cr-hint cr-counter">
                {description.length}/{MAX_TEXT_LENGTH}
              </span>
            </label>
          </CreateRequestsSection>

          <CreateRequestsSection step={3} title="How and when?">
            <label>
              Urgency level
              <select name="urgency" value={urgency} onChange={handleChange}>
                {URGENCY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Budget (CZK, optional)
              <input
                type="number"
                name="budget"
                value={budget}
                onChange={handleChange}
                min={0}
                max={99999999}
                step="1"
                placeholder="e.g. 300"
              />
            </label>

            <div className="cr-row">
              <label>
                Response deadline - date
                <input
                  type="date"
                  name="deadlineDate"
                  value={deadlineDate}
                  onChange={handleChange}
                  min={getTodayInputValue()}
                  required
                />
              </label>
              <label>
                Time
                <input
                  type="time"
                  name="deadlineTime"
                  value={deadlineTime}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>
          </CreateRequestsSection>

          {error && (
            <p role="alert" className="cr-error">
              {error}
            </p>
          )}

          <div className="cr-actions">
            <button
              type="button"
              className="cr-button-secondary"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cr-button-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Publishing..." : "Publish"}
            </button>
          </div>
        </form>

        <aside className="cr-sidebar">
          <CreateRequestsPreview
            user={user}
            course={course}
            title={title}
            description={description}
            urgency={urgency}
            budget={budget}
            deadline={deadline}
          />
          <CreateRequestsTips />
        </aside>
      </div>
    </main>
  );
}

export default CreateRequests;
