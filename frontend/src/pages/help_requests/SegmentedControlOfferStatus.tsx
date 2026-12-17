import SegmentedControl, { type SegmentOption } from "./SegmentedControl";

export type OfferStatusFilter = "all" | "pending" | "accepted" | "rejected";

type SegmentedControlOfferStatusProps = {
  status: OfferStatusFilter;
  onChange: (status: OfferStatusFilter) => void;
};

const STATUS_OPTIONS: SegmentOption<OfferStatusFilter>[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

function SegmentedControlOfferStatus({
  status,
  onChange,
}: SegmentedControlOfferStatusProps) {
  return (
    <SegmentedControl
      options={STATUS_OPTIONS}
      value={status}
      onChange={onChange}
      ariaLabel="Filter offers by status"
    />
  );
}

export default SegmentedControlOfferStatus;
