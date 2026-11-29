import "./ToggleSwitch.css";

type ToggleSwitchProps = {
  leftLabel: string;
  rightLabel: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  isDisabled?: boolean;
};

function ToggleSwitch({
  leftLabel,
  rightLabel,
  isOn,
  onChange,
  isDisabled = false,
}: ToggleSwitchProps) {
  return (
    <label className="toggle-switch">
      <span className={isOn ? "" : "is-active"}>{leftLabel}</span>
      <input
        type="checkbox"
        role="switch"
        checked={isOn}
        disabled={isDisabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="toggle-switch-track" aria-hidden="true" />
      <span className={isOn ? "is-active" : ""}>{rightLabel}</span>
    </label>
  );
}

export default ToggleSwitch;
