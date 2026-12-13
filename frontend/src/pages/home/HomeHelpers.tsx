import { useEffect, useState } from "react";
import { Link } from "react-router";
import API from "../../API/api";
import type { CourseSearchBy, HelperUser } from "../../API/types";
import "./HomeHelpers.css";

type HomeHelpersProps = {
  searchText: string; // empty ... show recommended users
  searchBy: CourseSearchBy;
};

type HelpersResponse = {
  key: string;
  users: HelperUser[];
  error: string | null;
};

function HomeHelpers({ searchText, searchBy }: HomeHelpersProps) {
  const [response, setResponse] = useState<HelpersResponse | null>(null);

  const requestKey = `${searchBy}:${searchText}`;
  useEffect(() => {
    // cancel the request if the search changed before the API finished
    let isCancelled = false;

    async function loadUsers() {
      try {
        const users = searchText
          ? await API.searchUsersByCourse(searchText, searchBy)
          : await API.getRecommendedUsers();
        if (!isCancelled) setResponse({ key: requestKey, users, error: null });
      } catch (err) {
        if (!isCancelled)
          setResponse({
            key: requestKey,
            users: [],
            error: Array.isArray(err) ? err.join(", ") : "Request failed",
          });
      }
    }

    loadUsers();
    return () => {
      isCancelled = true;
    };
  }, [searchText, searchBy, requestKey]);

  const isLoading = response?.key !== requestKey;

  return (
    <section className="home-helpers">
      <h2>
        {searchText ? `Helpers for "${searchText}"` : "Recommended helpers"}
      </h2>

      <div>
        {response?.error && <p role="alert">{response.error}</p>}
        {isLoading && <p>Loading...</p>}
        {!isLoading && !response?.error && response?.users.length === 0 && (
          <p>No helpers found.</p>
        )}
      </div>

      <ul className="home-helpers-list">
        {response?.users.map((user) => (
          <li key={user.id}>
            <CardHelper user={user} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function CardHelper({ user }: { user: HelperUser }) {
  return (
    <article className="home-helper-card">
      <img
        className="home-helper-avatar"
        src={user.profile_pic}
        alt=""
        width={64}
        height={64}
      />
      <h3>
        {user.name}
        {/* show verified icon */}
        {user.email_verified && user.alt_email_verified && (
          <span className="home-helper-verified" title="Verified student">
            {" "}
            &#10003;
          </span>
        )}
      </h3>

      <p className="home-helper-school">
        {user.university_name && <span>{user.university_name}</span>}
        {user.study_program && <span>{user.study_program}</span>}
      </p>

      {user.course_codes.length > 0 && (
        <ul className="home-helper-courses">
          {user.course_codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
      )}

      <p className="home-helper-stats">
        <span>
          {user.average_rating !== null
            ? `Rating ${user.average_rating.toFixed(1)}`
            : "No reviews yet"}
        </span>
        <span>{user.completed_help_requests} students helped</span>
      </p>
      <Link className="home-helper-link" to={`/portfolio/${user.id}`}>
        View profile
      </Link>
    </article>
  );
}

export default HomeHelpers;
