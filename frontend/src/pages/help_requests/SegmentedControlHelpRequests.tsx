import SegmentedControl, { type SegmentOption } from "./SegmentedControl";

export type Segment = "requests" | "offers";

type SegmentedControlHelpRequestsProps = {
  segment: Segment;
  onChange: (segment: Segment) => void;
};

const SEGMENTS: SegmentOption<Segment>[] = [
  { value: "requests", label: "Help requests" },
  { value: "offers", label: "My offers" },
];

function SegmentedControlHelpRequests({
  segment,
  onChange,
}: SegmentedControlHelpRequestsProps) {
  return (
    // if selected, change background color css
    <SegmentedControl
      options={SEGMENTS}
      value={segment}
      onChange={onChange}
      ariaLabel="View"
    />
  );
}

export default SegmentedControlHelpRequests;
