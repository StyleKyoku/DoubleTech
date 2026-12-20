import React from "react";
import styles from "./LoginPage.module.scss";

import { useAuth } from "../../../context/AuthContext";
import { getAuthFormErrors } from "../../../utils/authFormErrors";
import { validateAuthForm } from "../../../utils/validateAuthForm";
import { validateAvatar } from "../../../utils/validateAvatar";
import AvatarField from "../../../components/AvatarField/AvatarField";

import { Link, useNavigate } from "react-router-dom";

import logo from "/assets/images/logo.svg";

function RequiredInput({ placeholder, ...inputProps }) {
  return (
    <div className={styles["required-field"]}>
      <input {...inputProps} placeholder={placeholder} aria-label={placeholder} required />
    </div>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();

  const { user, login, register, isAuth, authActionLoading } = useAuth();
  const [chooseAction, setChooseAction] = React.useState("login");

  const [formData, setFormData] = React.useState({
    email: "",
    password: "",
    name: "",
    surname: "",
    phone: "",
    confirmPassword: "",
    rememberMe: false,
  });

  const [touched, setTouched] = React.useState({});

  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState("");
  const [avatarFile, setAvatarFile] = React.useState(null);

  React.useEffect(() => {
    if (!isAuth || !user) {
      return;
    }

    navigate(user.isAdmin ? "/admin" : "/profile", { replace: true });
  }, [isAuth, user, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === "checkbox" ? checked : value;

    const nextData = {
      ...formData,
      [name]: nextValue,
    };

    setFormData(nextData);
    setFormError("");

    if (touched[name]) {
      const error = validateAuthForm(nextData, chooseAction)[name] || "";
      upsertFieldError(name, error);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (touched[name]) return;

    const nextData = {
      ...formData,
      [name]: value,
    };

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    const error = validateAuthForm(nextData, chooseAction)[name] || "";
    upsertFieldError(name, error);
  };

  const upsertFieldError = (name, error) => {
    setErrors((prev) => {
      const copy = { ...prev };

      if (error) copy[name] = error;
      else delete copy[name];
      return copy;
    });
  };

  const handleAvatarChange = (file) => {
    setAvatarFile(file);
    upsertFieldError("avatar", validateAvatar(file));
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (authActionLoading) return;
    setFormError("");

    const allTouched = Object.keys(formData).reduce(
      (acc, k) => ((acc[k] = true), acc),
      {},
    );
    setTouched(allTouched);

    const errs = validateAuthForm(formData, chooseAction);
    if (chooseAction === "register") {
      const avatarError = validateAvatar(avatarFile);
      if (avatarError) errs.avatar = avatarError;
    }
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      return;
    }

    try {
      if (chooseAction === "login") {
        await login(formData.email, formData.password);
      } else {
        await register(
          formData.name,
          formData.surname,
          formData.email,
          formData.phone,
          formData.password,
          avatarFile,
        );
      }
    } catch (error) {
      const { fields, message } = getAuthFormErrors(error, chooseAction);
      setErrors(fields);
      setFormError(message);
    }
  };

  return (
    <div className={styles["login-page"]}>
      <section className={styles["login-sec"]}>
        <div className={styles["login-heading"]}>
          <Link to="/">
            <img src={logo} alt="Logo" className={styles["login-logo"]} />
          </Link>
          <h1>
            {chooseAction === "login" ? "Sign in" : "Sign up"} your account
          </h1>
        </div>
        {chooseAction === "login" ? (
          <form
            className={styles["sign-form-container"]}
            onSubmit={handleSubmit}
            noValidate
          >
            <RequiredInput
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={styles["form-input"]}
              placeholder="e-mail"
            />
            <div className={styles["input-error"]}>
              {touched.email && errors.email ? errors.email : ""}
            </div>
            <RequiredInput
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={styles["form-input"]}
              placeholder="password"
            />
            <div className={styles["input-error"]}>
              {touched.password && errors.password ? errors.password : ""}
            </div>
            <div className={styles["remember-me-wrapper"]}>
              <input
                type="checkbox"
                name="rememberMe"
                className={styles["login-remember-me"]}
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <label htmlFor="rememberMe" className={styles["form-input"]}>
                remember me
              </label>
            </div>
            <div className={styles["request-error"]} role="alert">
              {formError}
            </div>
            <button
              disabled={authActionLoading}
              type="submit"
              className={styles["button-submit"]}
            >
              Sign in
            </button>

            <button type="button" className={styles["login-button-forgot"]}>
              Forgot password?
            </button>

            <div className={styles["login-button-reg-wrapper"]}>
              <button
                type="button"
                className={styles["login-button-reg"]}
                onClick={() => {
                  setChooseAction("register");
                  setTouched({});
                  setErrors({});
                  setFormError("");
                  setAvatarFile(null);
                }}
              >
                Create an account
              </button>
            </div>
          </form>
        ) : (
          <form
            className={`${styles["sign-form-container"]} ${styles["register-form"]}`}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className={styles["name-surname"]}>
              <RequiredInput
                type="text"
                name="name"
                className={styles["form-input"]}
                placeholder="Name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              <RequiredInput
                type="text"
                name="surname"
                className={styles["form-input"]}
                placeholder="Surname"
                value={formData.surname}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </div>
            <div className={styles["name-surname-errors"]}>
              <div
                className={`${styles["input-error"]} ${styles["one-field-error"]}`}
              >
                <div>{touched.name && errors.name ? errors.name : ""}</div>
                <div>
                  {touched.surname && errors.surname ? errors.surname : ""}
                </div>
              </div>
            </div>
            <RequiredInput
              type="text"
              name="phone"
              className={styles["form-input"]}
              placeholder="phone number"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <div className={styles["input-error"]}>
              {touched.phone && errors.phone ? errors.phone : ""}
            </div>
            <div className={styles["avatar-slot"]}>
              <AvatarField
                file={avatarFile}
                onChange={handleAvatarChange}
                error={errors.avatar}
                disabled={authActionLoading}
              />
            </div>
            <RequiredInput
              type="email"
              name="email"
              className={styles["form-input"]}
              placeholder="e-mail"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <div className={styles["input-error"]}>
              {touched.email && errors.email ? errors.email : ""}
            </div>
            <RequiredInput
              type="password"
              name="password"
              className={styles["form-input"]}
              placeholder="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <div className={styles["input-error"]}>
              {touched.password && errors.password ? errors.password : ""}
            </div>
            <RequiredInput
              type="password"
              name="confirmPassword"
              className={styles["form-input"]}
              placeholder="confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <div className={styles["input-error"]}>
              {touched.confirmPassword && errors.confirmPassword
                ? errors.confirmPassword
                : ""}
            </div>
            <div className={styles["request-error"]} role="alert">
              {formError}
            </div>
            <button
              disabled={authActionLoading}
              type="submit"
              className={styles["button-submit"]}
            >
              Sign up
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
