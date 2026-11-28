import Api from "../api";

export default {
  async getAll(apiEndpoint, options) {
    try {
      const response = await Api.get(apiEndpoint, options);
      return response.data;
    } catch (error) {
      if (
        error.response &&
        error?.response?.data &&
        error?.response?.data?.message
      ) {
        throw new Error(error?.response?.data?.message);
      } else {
        throw new Error("An error occurred while creating the item.");
      }
    }
  },

  async getById(apiEndpoint, id) {
    try {
      const response = await Api.get(`${apiEndpoint}/${id}`);
      return response.data;
    } catch (error) {
      if (
        error.response &&
        error?.response?.data &&
        error?.response?.data?.message
      ) {
        throw new Error(error?.response?.data?.message);
      } else {
        throw new Error("An error occurred while reading the data.");
      }
    }
  },

  // `options` is passed to axios (e.g. `onUploadProgress` for file uploads).
  async create(apiEndpoint, payload, options = {}) {
    try {
      const response = await Api.post(apiEndpoint, payload, options);
      return response?.data;
    } catch (error) {
      if (
        error.response &&
        error?.response?.data &&
        error?.response?.data?.message
      ) {
        const err = new Error(error?.response?.data?.message);
        // Rate-limited responses (e.g. the OTP send limit, HTTP 429) tell us
        // how many seconds to wait — keep it for the caller.
        err.status = error.response.status;
        err.retryAfter = error.response.data.retryAfter;
        throw err;
      } else {
        const err = new Error("An error occurred while creating the state.");
        err.status = error?.response?.status;
        err.isNetworkError = !error?.response;
        throw err;
      }
    }
  },

  async update(apiEndpoint, id, payload) {
    try {
      const response = await Api.patch(`${apiEndpoint}/${id}`, payload);
      return response.data;
    } catch (error) {
      if (
        error.response &&
        error?.response?.data &&
        error?.response?.data?.message
      ) {
        throw new Error(error?.response?.data?.message);
      } else {
        throw new Error("An error occurred while updating.");
      }
    }
  },

  async patch(apiEndpoint, payload, options = {}) {
    try {
      const response = await Api.patch(`${apiEndpoint}`, payload, options);
      return response.data;
    } catch (error) {
      const err = new Error(
        error?.response?.data?.message || "An error occurred while updating."
      );
      // Let callers tell server errors (5xx) and lost connections apart.
      err.status = error?.response?.status;
      err.isNetworkError = !error?.response;
      throw err;
    }
  },

  async delete(apiEndpoint, id) {
    try {
      const response = await Api.delete(`${apiEndpoint}/${id}`);
      return response?.data;
    } catch (error) {
      if (
        error.response &&
        error?.response?.data &&
        error?.response?.data?.message
      ) {
        throw new Error(error?.response?.data?.message);
      } else {
        throw new Error("An error occurred while deleting.");
      }
    }
  },
};
