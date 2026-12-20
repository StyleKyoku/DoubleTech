import styles from "./AdminPage.module.scss";

export default function AdminPage({ title, description, actions, children }) {
  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div className={styles.text}>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>

        {actions && <div className={styles.actions}>{actions}</div>}
      </header>

      <div className={styles.content}>{children}</div>
    </section>
  );
}
