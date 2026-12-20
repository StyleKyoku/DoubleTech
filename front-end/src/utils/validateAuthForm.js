export function validateAuthForm(data, mode) {
  const errors = {};

  if (!data.email) errors.email = "Enter your email";
  else if (!/^\S+@\S+\.\S+$/.test(data.email)) errors.email = "Invalid e-mail";

  if (!data.password) errors.password = "Invalid password";
  else if (data.password.length < 8) errors.password = "Min 8 characters";

  if (mode === "register") {
    if (!data.name) errors.name = "Enter your name";
    else if (data.name.length < 3) errors.name = "Min 3 characters";

    if (!data.surname) errors.surname = "Enter your surname";
    else if (data.surname.length < 3) errors.surname = "Min 3 characters";

    if (!data.phone || !/^[\d\s()+-]{7,}$/.test(data.phone)) {
      errors.phone = "Invalid phone number";
    }

    if (!data.password) errors.password = "Enter your password";
    else if (data.password.length < 8) errors.password = "Min 8 characters";
    else if (
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}/.test(
        data.password,
      )
    ) {
      errors.password =
        "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character";
    }

    if (!data.confirmPassword) errors.confirmPassword = "Confirm your password";
    else if (data.password !== data.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
  }

  return errors;
}
