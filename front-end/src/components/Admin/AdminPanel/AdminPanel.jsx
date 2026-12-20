import styles from "./AdminPanel.module.scss";

export default function AdminPanel({ title, description, actions, children }) {
  const hasHeader = title || description || actions;

  return (
    <div className={styles.panel}>
      {hasHeader && (
        <div className={styles.header}>
          <div className={styles.text}>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>

          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}

      <div className={styles.content}>{children}</div>
    </div>
  );
}
