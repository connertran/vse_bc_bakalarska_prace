import { useEffect, useRef, useState } from "react";
import API from "../../API/api";
import type { UserCourse } from "../../API/types";
import ToggleSwitch from "../../components/ToggleSwitch";
import DetailRow from "./DetailRow";
import "./CourseDetailsPopUp.css";

type CourseDetailsPopUpProps = {
  course: UserCourse;
  userId: number;
  isOwnProfile: boolean; // if the user owns the account, show the private info
  onClose: () => void;
  onDeleted: () => void;
  onNotificationChanged: () => void; // parent reloads the course list
};

function CourseDetailsPopUp({
  course,
  userId,
  isOwnProfile,
  onClose,
  onDeleted,
  onNotificationChanged,
}: CourseDetailsPopUpProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(
    Boolean(course.notification_enabled),
  );
  const [isSavingNotification, setIsSavingNotification] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // pop up
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  async function handleNotificationChange(isOn: boolean) {
    setIsSavingNotification(true);
    setError(null);
    try {
      await API.updateCourseNotification(
        Number(userId),
        Number(course.id),
        isOn,
      );
      setIsNotificationEnabled(isOn);
      onNotificationChanged();
    } catch (err) {
      setError(Array.isArray(err) ? err.join(", ") : "Request failed");
    } finally {
      setIsSavingNotification(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      await API.deleteUserCourse(Number(userId), Number(course.id));
      onDeleted();
    } catch (err) {
      setError(Array.isArray(err) ? err.join(", ") : "Request failed");
      setIsDeleting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="course-details-popup"
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
    >
      <div className="course-details-header">
        <h3>Course details</h3>
        <button type="button" onClick={onClose} aria-label="Close">
          X
        </button>
      </div>

      {/* info from the course table */}
      <section>
        <h4>Course</h4>
        <dl className="course-details-list">
          <DetailRow label="Course code" value={course.course_code} />
          <DetailRow label="Name" value={course.name} />
          <div className="course-details-row">
            <dt>Syllabus</dt>
            <dd>
              <a href={course.syllabus_url} target="_blank" rel="noreferrer">
                {course.syllabus_url}
              </a>
            </dd>
          </div>
          <DetailRow label="Active" value={course.is_active ? "Yes" : "No"} />
        </dl>
      </section>

      {/* info from the user_course table */}
      <section>
        <h4>{isOwnProfile ? "Your info" : "User's info"}</h4>
        <dl className="course-details-list">
          <DetailRow label="Status" value={course.course_status} />
          <DetailRow
            label="Confidence in explaining"
            value={`${course.confidence_in_explaining} / 5`}
          />
          <DetailRow
            label="Favourite topics"
            value={course.fav_topics || "-"}
          />
          {/* private: only admin and the user themselves can see it */}
          {isOwnProfile && (
            <div className="course-details-row">
              <dt>Notifications</dt>
              <dd>
                <ToggleSwitch
                  leftLabel="Disabled"
                  rightLabel="Enabled"
                  isOn={isNotificationEnabled}
                  onChange={handleNotificationChange}
                  isDisabled={isSavingNotification}
                />
              </dd>
            </div>
          )}
        </dl>
      </section>

      {error && <p role="alert">{error}</p>}

      {/* the owner can delete the course from their portfolio */}
      {isOwnProfile &&
        (isConfirmingDelete ? (
          <div className="course-details-actions">
            <span>Remove this course?</span>
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button type="button" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </button>
          </div>
        ) : (
          <div className="course-details-actions">
            <button type="button" onClick={() => setIsConfirmingDelete(true)}>
              Delete
            </button>
          </div>
        ))}
    </dialog>
  );
}

export default CourseDetailsPopUp;
