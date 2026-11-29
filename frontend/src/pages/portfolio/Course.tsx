import { useState } from "react";
import type { UserCourse } from "../../API/types";
import CourseDetailsPopUp from "./CourseDetailsPopUp";

type CourseProps = {
  course: UserCourse;
  userId: number; // check if the course is owned by the user
  isOwnProfile: boolean;
  onDeleted: () => void;
  onNotificationChanged: () => void;
};

function Course({
  course,
  userId,
  isOwnProfile,
  onDeleted,
  onNotificationChanged,
}: CourseProps) {
  const [isPopUpOpen, setIsPopUpOpen] = useState(false);

  function handleDeleted() {
    setIsPopUpOpen(false);
    onDeleted();
  }

  return (
    <article className="portfolio-course-card">
      <p>
        {course.name} ({course.course_code})
      </p>
      <div className="portfolio-course-actions">
        <span className="portfolio-course-status">{course.course_status}</span>
        <button
          type="button"
          className="portfolio-course-view"
          onClick={() => setIsPopUpOpen(true)}
        >
          View
        </button>
      </div>
      {isPopUpOpen && (
        <CourseDetailsPopUp
          course={course}
          userId={userId}
          isOwnProfile={isOwnProfile}
          onClose={() => setIsPopUpOpen(false)}
          onDeleted={handleDeleted}
          onNotificationChanged={onNotificationChanged}
        />
      )}
    </article>
  );
}

export default Course;
