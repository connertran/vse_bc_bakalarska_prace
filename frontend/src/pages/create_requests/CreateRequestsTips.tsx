// static tips for writing a good help request
const TIPS = [
  "Only helpers who know the selected course will see your request.",
  "Use a short title to briefly describe the problem.",
  "Describe what you already tried and what are you confused about.",
  "Mention any exam or assignment date in the description.",
  "Set a realistic budget and deadline to get faster responses.",
];

function CreateRequestsTips() {
  return (
    <section className="cr-card" aria-label="Tips">
      <h2>Tips for a good request</h2>
      <ul className="cr-tips">
        {TIPS.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </section>
  );
}

export default CreateRequestsTips;
