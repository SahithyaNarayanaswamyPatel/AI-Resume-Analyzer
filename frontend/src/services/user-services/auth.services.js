import axios from "axios";

// Correct way to read from .env
const BASE_URL = process.env.REACT_APP_BASE_URL;

console.log(BASE_URL);


/**
 * Handles user login
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ token: string, user: object }>}
 */
export const loginUser = async (email, password) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || "Login failed. Please try again.";
    throw new Error(message);
  }
};

/**
 * Handles user registration
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ token: string, user: object }>}
 */
export const registerUser = async (name, email, password) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/register`, {
      name,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || "Registration failed. Please try again.";
    throw new Error(message);
  }
};

export const loginAdmin = async (email, password) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/admin/login`, {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || "Recruiter login failed. Please try again.";
    throw new Error(message);
  }
};


export const registerAdmin = async (name, email, designation, companyName, password) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/admin/register`, {
      name,
      email,
      designation,
      company : companyName,
      password
    });
    console.log(response);
    
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || "Recruiter registration failed. Please try again.";
    throw new Error(message);
  }
};