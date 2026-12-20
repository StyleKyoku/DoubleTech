const accountFields = ["name", "surname", "email", "phone", "password"];

export function getAuthFormErrors(error, action) {
  const { status, data } = error.response ?? {};
  const signingIn = action === "login";
  const addingUser = action === "addUser";
  const fallback = signingIn
    ? "Could not sign in. Please try again."
    : addingUser
      ? "Could not create the user. Please try again."
      : "Could not create your account. Please try again.";
  const fields = {};
  let message = fallback;

  if (error.code === "AVATAR_UPLOAD_UNAVAILABLE") {
    fields.avatar = "Avatar upload is not available yet. Remove the file to create the account without an avatar.";
    message = "Check the highlighted field and try again.";
  } else if (status === 400 || status === 409) {
    for (const name of signingIn ? ["email", "password"] : [...accountFields, "avatar"]) {
      const field = [data?.[name]].flat()
        .filter((value) => typeof value === "string" && value.trim())
        .join(" ");
      if (field) fields[name] = field;
    }

    message = Object.keys(fields).length
      ? "Check the highlighted fields and try again."
      : signingIn
        ? "Check your email and password and try again."
        : status === 409
          ? "An account with these details already exists."
          : "Check the entered details and try again.";
  } else if (status === 401 || error.code === "AUTH_REQUIRED") {
    message = signingIn
      ? "Incorrect email or password."
      : "Your session has expired. Sign in again to continue.";
  } else if (status === 403) {
    message = addingUser
      ? "You do not have permission to create users."
      : "Access was denied. Contact support if this continues.";
  } else if (status === 429) {
    message = "Too many attempts. Wait a moment and try again.";
  } else if (status >= 500) {
    message = "The server is temporarily unavailable. Please try again later.";
  } else if (!status && ["ECONNABORTED", "ETIMEDOUT"].includes(error.code)) {
    message = "The request timed out. Please try again.";
  } else if (!status && (error.code === "ERR_NETWORK" || error.request)) {
    message = "Could not reach the server. Check your connection and try again.";
  }

  return { fields, message };
}
