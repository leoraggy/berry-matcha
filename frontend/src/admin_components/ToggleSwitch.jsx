import styles from "./styles/ToggleSwitch.module.css";

function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled = false,
  insideLabel = false,
}) {
  return (
    <label className={styles.container}>
      {label && !insideLabel && <span className={styles.label}>{label}</span>}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`${styles.track} ${checked ? styles.checked : ""} ${insideLabel ? styles.withLabel : ""}`}
      >
        {insideLabel && label && (
          <span className={styles.switchText}>{label}</span>
        )}
        <span className={styles.thumb} />
      </button>
    </label>
  );
}

export default ToggleSwitch;
