import api from "./api";

function normalizeUser(user) {
  if (!user) {
    return null;
  }

  return {
    ...user,
    isAdmin: user.is_staff ?? user.isAdmin ?? false,
  };
}

export async function loginUser(email, password) {
  const response = await api.post("/api/login/", {
    email,
    password,
  });

  const { user, access } = response.data;

  localStorage.setItem("access_token", access);

  return {
    user: normalizeUser(user),
    token: access,
  };
}

async function postUser(url, fields, avatar, config = {}) {
  let payload = { ...fields, avatarUrl: null };

  if (avatar) {
    // Both endpoints need to expose a writable file field before accepting avatars.
    const metadata = await api.options(url, config);
    const avatarField = metadata.data?.actions?.POST?.avatar;
    if (!avatarField || avatarField.read_only) {
      const error = new Error("Avatar upload is not available yet");
      error.code = "AVATAR_UPLOAD_UNAVAILABLE";
      throw error;
    }

    payload = new FormData();
    for (const [name, value] of Object.entries(fields)) {
      payload.append(name, String(value));
    }
    payload.append("avatar", avatar);
  }

  const response = await api.post(url, payload, config);
  return response.data;
}

export async function registerUser(name, surname, email, phone, password, avatar = null) {
  const fields = {
    name: name.trim(),
    surname: surname.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    password,
  };
  return postUser("/api/users/", fields, avatar);
}

export async function createAdminUser({
  name,
  surname,
  email,
  phone,
  password,
  is_staff,
  avatar = null,
}) {
  const token = localStorage.getItem("access_token");
  if (!token) {
    const error = new Error("No active session");
    error.code = "AUTH_REQUIRED";
    throw error;
  }

  const url = "/api/admin/users/";
  const config = { headers: { Authorization: `Bearer ${token}` } };
  const fields = { name, surname, email, phone, password, is_staff };
  return postUser(url, fields, avatar, config);
}

export async function logoutUser() {
  localStorage.removeItem("access_token");

  return {
    success: true,
  };
}

export async function getCurrentUser() {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("No active session");
  }

  const response = await api.get("/api/me/", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return {
    user: normalizeUser(response.data),
    token,
  };
}

export async function getUsers() {
  const response = await api.get("/api/users/");

  return response.data.map(normalizeUser);
}

export async function getUsersPage(page, pageSize) {
  const count = 85;
  const startIndex = (page - 1) * pageSize;
  const remaining = count - startIndex;

  const length = Math.max(0, Math.min(pageSize, remaining));

  const results = Array.from({ length }, (_, index) => {
    const userId = count - startIndex - index;
    return {
      id: userId,
      name: `User ${userId}`,
      surname: `Surname ${userId}`,
      email: `user${userId}@example.com`,
      phone: `+123456789${userId}`,
      isAdmin: userId % 2 === 0,
      avatarUrl: null,
    };
  });

  return {
    count,
    results,
  };
}

export async function updateUser(updatedData) {
  const response = await api.put("/api/me/", updatedData);

  return {
    user: normalizeUser(response.data),
  };
}
