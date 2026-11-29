import { useState } from "react";
import type { UserCourse } from "../../API/types";
import AddCoursePopUp from "./AddCoursePopUp";
import Course from "./Course";

type PortfolioCoursesProps = {
  courses: UserCourse[];
  userId: number;
  isOwnProfile: boolean;
  onCoursesChanged: () => void; // a course was added or deleted => parent refreshed the list of courses
};

// default # of courses visible
// if user wants to see more, press "Show more"
const COURSES_PREVIEW_COUNT = 4;

function PortfolioCourses({
  courses,
  userId,
  isOwnProfile,
  onCoursesChanged,
}: PortfolioCoursesProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPopUpOpen, setIsPopUpOpen] = useState(false);

  // close the pop up after adding a course
  function handleAdded() {
    setIsPopUpOpen(false);
    onCoursesChanged();
  }

  const visibleCourses = isExpanded
    ? courses
    : courses.slice(0, COURSES_PREVIEW_COUNT);
  const hasMore = courses.length > COURSES_PREVIEW_COUNT;

  return (
    <section className="portfolio-courses">
      <div className="portfolio-courses-header">
        <h2>Related Courses</h2>

        {isOwnProfile && (
          <button type="button" onClick={() => setIsPopUpOpen(true)}>
            Add course
          </button>
        )}
      </div>

      {courses.length === 0 && <p>No courses added yet.</p>}

      <div className="portfolio-courses-list">
        {visibleCourses.map((course) => (
          <Course
            key={course.id}
            course={course}
            userId={userId}
            isOwnProfile={isOwnProfile}
            onDeleted={onCoursesChanged}
            onNotificationChanged={onCoursesChanged}
          />
        ))}
      </div>

      {hasMore && (
        <button
          type="button"
          className="portfolio-courses-more"
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? "Show less" : "Show more"}
        </button>
      )}

      {isPopUpOpen && (
        <AddCoursePopUp
          userId={userId}
          ownedCourseIds={courses.map((course) => course.id)}
          onClose={() => setIsPopUpOpen(false)}
          onAdded={handleAdded}
        />
      )}
    </section>
  );
}

export default PortfolioCourses;
