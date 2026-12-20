import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createAdminUser } from "../../../../api/authApi";
import AdminPage from "../../../../components/Admin/AdminPage/AdminPage";
import AdminPanel from "../../../../components/Admin/AdminPanel/AdminPanel";
import AvatarField from "../../../../components/AvatarField/AvatarField";
import { getAuthFormErrors } from "../../../../utils/authFormErrors";
import { validateAuthForm } from "../../../../utils/validateAuthForm";
import { validateAvatar } from "../../../../utils/validateAvatar";
import styles from "./AdminAddUser.module.scss";

function UserField({ label, error, hint, name, ...inputProps }) {
  const hintId = hint && `${name}-hint`;
  const errorId = error && `${name}-error`;
  const description = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label} <span className={styles.required} aria-hidden="true">*</span>
      </label>
      <input
        {...inputProps}
        id={name}
        name={name}
        aria-describedby={description}
        aria-invalid={Boolean(error)}
        required
      />
      {hint && <small className={styles.hint} id={hintId}>{hint}</small>}
      {error && <small className={styles.error} id={errorId}>{error}</small>}
    </div>
  );
}

function readForm(form) {
  const data = new FormData(form);
  const avatar = data.get("avatar");

  return {
    name: data.get("name").trim(),
    surname: data.get("surname").trim(),
    email: data.get("email").trim().toLowerCase(),
    phone: data.get("phone").trim(),
    password: data.get("password"),
    confirmPassword: data.get("confirmPassword"),
    is_staff: data.has("is_staff"),
    avatar: avatar?.name ? avatar : null,
  };
}

export default function AdminAddUser() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdministrator, setIsAdministrator] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");

  function handleBlur(event) {
    const { name, type } = event.target;
    if (type === "checkbox" || type === "file" || !name) return;

    const errors = validateAuthForm(readForm(event.currentTarget), "register");
    setFieldErrors((current) => ({ ...current, [name]: current[name] || errors[name] }));
  }

  function handleChange(event) {
    const { name, type } = event.target;
    if (type === "file") return;
    setFormError("");

    const errors = validateAuthForm(readForm(event.currentTarget), "register");
    setFieldErrors((current) => ({
      ...current,
      [name]: current[name] ? errors[name] : undefined,
      confirmPassword: current.confirmPassword ? errors.confirmPassword : undefined,
    }));
  }

  function handleAvatarChange(file) {
    setAvatarFile(file);
    setFieldErrors((current) => ({ ...current, avatar: validateAvatar(file) }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const data = readForm(event.currentTarget);
    const errors = validateAuthForm(data, "register");
    const avatarError = validateAvatar(data.avatar);
    if (avatarError) errors.avatar = avatarError;
    setFieldErrors(errors);
    setFormError("");
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    try {
      await createAdminUser(data);
      navigate("/admin/users");
    } catch (error) {
      const { fields, message } = getAuthFormErrors(error, "addUser");
      setFieldErrors(fields);
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AdminPage title="Add user" description="Create a new DoubleTech user account.">
      <form
        className={styles.form}
        onSubmit={handleSubmit}
        onBlur={handleBlur}
        onChange={handleChange}
        aria-busy={isSubmitting}
        noValidate
      >
        <AdminPanel
          title="Personal information"
          description="Basic details for the new user."
        >
          <div className={styles.fields}>
            <UserField name="name" label="Name" placeholder="Enter name" maxLength={100} error={fieldErrors.name} />
            <UserField name="surname" label="Surname" placeholder="Enter surname" maxLength={100} error={fieldErrors.surname} />
            <UserField name="phone" label="Phone" type="tel" placeholder="Enter phone number" maxLength={30} error={fieldErrors.phone} />
            <AvatarField
              file={avatarFile}
              onChange={handleAvatarChange}
              error={fieldErrors.avatar}
              disabled={isSubmitting}
            />
          </div>
        </AdminPanel>

        <AdminPanel
          title="Account credentials"
          description="Login information for the new account."
        >
          <div className={`${styles.fields} ${styles.credentials}`}>
            <UserField
              name="email"
              label="E-mail"
              type="email"
              placeholder="name@example.com"
              autoComplete="off"
              maxLength={254}
              error={fieldErrors.email}
            />
            <UserField
              name="password"
              label="Password"
              type="password"
              placeholder="Enter password"
              autoComplete="new-password"
              hint="Use at least 8 characters, including uppercase and lowercase letters, a number, and one of @$!%*?&."
              error={fieldErrors.password}
            />
            <UserField
              name="confirmPassword"
              label="Confirm password"
              type="password"
              placeholder="Repeat password"
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
            />
          </div>
          <div className={styles.role}>
            <div className={styles["role-text"]}>
              <label htmlFor="admin-role">Administrator</label>
              <p id="admin-role-hint" className={styles.hint}>Allow access to the DoubleTech admin area.</p>
            </div>
            <input
              className={styles.switch}
              id="admin-role"
              name="is_staff"
              type="checkbox"
              role="switch"
              checked={isAdministrator}
              onChange={(event) => setIsAdministrator(event.target.checked)}
              aria-describedby={
                isAdministrator
                  ? "admin-role-hint admin-role-warning"
                  : "admin-role-hint"
              }
            />
          </div>
          {isAdministrator && (
            <p className={styles.warning} id="admin-role-warning" role="alert">
              <strong>Warning:</strong> This user will be an administrator and can manage the website.
            </p>
          )}
        </AdminPanel>

        {formError && <p className={styles.error} role="alert">{formError}</p>}

        <div className={styles.actions}>
          <button type="submit" className={styles.submit} disabled={isSubmitting}>
            <span aria-hidden="true" className={styles.plus}>+</span>
            {isSubmitting ? "Creating user..." : "Create user"}
          </button>
        </div>
      </form>
    </AdminPage>
  );
}
