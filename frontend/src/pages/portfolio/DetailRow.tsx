function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="course-details-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default DetailRow;
