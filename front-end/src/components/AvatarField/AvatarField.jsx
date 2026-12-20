import { useRef } from "react";
import { avatarTypes } from "../../utils/validateAvatar";
import closeIcon from "/assets/images/global_icons/close-icon.svg";
import styles from "./AvatarField.module.scss";

export default function AvatarField({ file, onChange, error, disabled = false }) {
  const inputRef = useRef(null);

  function removeAvatar() {
    inputRef.current.value = "";
    onChange(null);
    inputRef.current.focus();
  }

  return (
    <div className={styles.field}>
      <label htmlFor="avatar">
        Avatar <span className={styles.hint}>(optional)</span>
      </label>
      <div className={styles.control}>
        <input
          ref={inputRef}
          id="avatar"
          name="avatar"
          type="file"
          accept={avatarTypes.join(",")}
          onChange={(event) => onChange(event.target.files[0] || null)}
          disabled={disabled}
          aria-describedby={error ? "avatar-hint avatar-error" : "avatar-hint"}
          aria-invalid={Boolean(error)}
        />
        {file && (
          <button
            type="button"
            className={styles.remove}
            onClick={removeAvatar}
            disabled={disabled}
            aria-label="Remove avatar"
            title="Remove avatar"
          >
            <img src={closeIcon} alt="" />
          </button>
        )}
      </div>
      <small id="avatar-hint" className={styles.hint}>
        PNG, JPEG, WebP or SVG. Maximum size: 2 MB.
      </small>
      {error && <small className={styles.error} id="avatar-error">{error}</small>}
    </div>
  );
}
