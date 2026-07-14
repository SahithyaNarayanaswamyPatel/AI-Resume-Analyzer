export const getCurrentUser = () => {
  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");
  const name = localStorage.getItem("name"); // optional if set during signup

  if (!token) return null;

  return {
    token,
    email,
    name,
  };
};

export const isLoggedIn = () => {
  return !!localStorage.getItem("token");
};
