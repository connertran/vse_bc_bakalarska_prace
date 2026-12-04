import { useState } from "react";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import type { CourseSearchBy } from "../../API/types";
import HomeHero from "./HomeHero";
import HomeHelpers from "./HomeHelpers";

function Home() {
  const [search, setSearch] = useState<{ text: string; by: CourseSearchBy }>({
    text: "",
    by: "code",
  });

  return (
    <>
      <LoggedInStatusRedirection />
      <main>
        <HomeHero onSearch={(text, by) => setSearch({ text, by })} />
        <HomeHelpers searchText={search.text} searchBy={search.by} />
      </main>
    </>
  );
}

export default Home;
