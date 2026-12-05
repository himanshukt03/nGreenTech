/**
 * Spam trap: an input real visitors never see or reach (off-screen, skipped by keyboard and screen readers) but form-filling bots
 * usually fill in. The submit handlers drop any submission where it has a value (see `looksLikeBot` in lib/utils).
 */
const Honeypot = () => (
  <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
    <label>
      Leave this field empty
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
);

export default Honeypot;
