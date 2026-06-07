// src/api.js

import axios from "axios";

export default axios.create({
  baseURL: "https://moodflix-backend-l6f7.onrender.com"
});