import { useState, type FormEvent } from "react";
import type { CourseSearchBy } from "../../API/types";
import ToggleSwitch from "../../components/ToggleSwitch";
import "./HomeHero.css";

type HomeHeroProps = {
  onSearch: (text: string, by: CourseSearchBy) => void;
};

function HomeHero({ onSearch }: HomeHeroProps) {
  const [inputValue, setInputValue] = useState("");
  const [searchBy, setSearchBy] = useState<CourseSearchBy>("code");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // update the search state
    // component HomeHelpers will use the state to fetch the users
    onSearch(inputValue.trim(), searchBy);
  }

  return (
    <section className="home-hero">
      <h1>Study with someone who knows your course.</h1>

      <form className="home-hero-form" onSubmit={handleSubmit}>
        <input
          className="home-hero-input"
          type="search"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={
            searchBy === "code"
              ? "Search by course code (e.g. 4IT101)"
              : "Search by course name"
          }
          aria-label="Search courses"
          maxLength={155}
        />
        <button type="submit">Find helpers</button>

        {/* toggle switch: OFF: by code VS ON: by name */}
        <ToggleSwitch
          leftLabel="Code"
          rightLabel="Name"
          isOn={searchBy === "name"}
          onChange={(isOn) => setSearchBy(isOn ? "name" : "code")}
        />
      </form>
    </section>
  );
}

export default HomeHero;
