import { useEffect, useState } from "react";
import API from "../../API/api";
import type { CourseSearchBy, CourseSearchResult } from "../../API/types";
import ToggleSwitch from "../../components/ToggleSwitch";

type CreateRequestsCourseSearchProps = {
  selectedCourse: CourseSearchResult | null;
  onSelect: (course: CourseSearchResult | null) => void;
};

type SearchResponse = {
  key: string;
  courses: CourseSearchResult[];
  error: string | null;
};

// send request only after the user paused typing (500ms)
const SEARCH_DEBOUNCE_MS = 500;

function CreateRequestsCourseSearch({
  selectedCourse,
  onSelect,
}: CreateRequestsCourseSearchProps) {
  const [inputValue, setInputValue] = useState(""); // search bar value
  const [searchText, setSearchText] = useState(""); // value sent to the backend
  const [searchBy, setSearchBy] = useState<CourseSearchBy>("code");
  const [response, setResponse] = useState<SearchResponse | null>(null);

  // debouncing: send request only after the user paused typing (500ms)
  useEffect(() => {
    const timeoutId = setTimeout(
      () => setSearchText(inputValue),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [inputValue]);

  const requestKey = `${searchBy}:${searchText}`;
  useEffect(() => {
    // cancel the request if the user searched for something else meanwhile
    let isCancelled = false;

    async function loadCourses() {
      try {
        const courses = await API.searchCourses(searchText, searchBy);
        if (!isCancelled)
          setResponse({ key: requestKey, courses, error: null });
      } catch (err) {
        if (!isCancelled)
          setResponse({
            key: requestKey,
            courses: [],
            error: Array.isArray(err) ? err.join(", ") : "Request failed",
          });
      }
    }

    loadCourses();
    return () => {
      isCancelled = true;
    };
  }, [searchText, searchBy, requestKey]);

  const isLoading = response?.key !== requestKey;

  // change the selected course
  if (selectedCourse)
    return (
      <div className="cr-selected-course">
        <div>
          <strong>{selectedCourse.course_code}</strong>
          <span>{selectedCourse.name}</span>
        </div>
        <button
          type="button"
          className="cr-button-secondary"
          onClick={() => onSelect(null)}
        >
          Change
        </button>
      </div>
    );

  return (
    <div className="cr-course-search">
      <div className="cr-course-search-bar">
        <input
          type="search"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={
            searchBy === "code"
              ? "Search by course code, e.g. 4IT101"
              : "Search by course name"
          }
          aria-label="Search courses"
          maxLength={155}
        />
        {/* toggle switch: off: search by code, on: search by name */}
        <ToggleSwitch
          leftLabel="Code"
          rightLabel="Name"
          isOn={searchBy === "name"}
          onChange={(isOn) => setSearchBy(isOn ? "name" : "code")}
        />
      </div>

      <div aria-live="polite">
        {response?.error && <p role="alert">{response.error}</p>}
        {isLoading && <p className="cr-hint">Loading...</p>}
        {!isLoading && !response?.error && response?.courses.length === 0 && (
          <p className="cr-hint">No courses found.</p>
        )}
      </div>

      <ul className="cr-course-list">
        {response?.courses.map((course) => (
          <li key={course.id}>
            <button
              type="button"
              className="cr-course-item"
              onClick={() => onSelect(course)}
            >
              <strong>{course.course_code}</strong>
              <span>{course.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CreateRequestsCourseSearch;
