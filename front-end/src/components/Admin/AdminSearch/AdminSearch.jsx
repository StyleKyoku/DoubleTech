import { useRef } from "react";
import searchIcon from "/assets/images/header/search.svg";
import closeIcon from "/assets/images/global_icons/close-icon.svg";
import styles from "./AdminSearch.module.scss";

export default function AdminSearch({ value, onChange, label, placeholder }) {
  const inputRef = useRef(null);

  function clearSearch() {
    onChange("");
    inputRef.current.focus();
  }

  return (
    <div className={styles.search} role="search" aria-label={label}>
      <img className={styles.icon} src={searchIcon} alt="" />
      <input
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={clearSearch}>
          <img src={closeIcon} alt="" />
        </button>
      )}
    </div>
  );
}
