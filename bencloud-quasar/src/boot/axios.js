import { boot } from 'quasar/wrappers'
import axios from 'axios'

// Be careful when using SSR for cross-request state pollution
// due to creating a Singleton instance here;
// If any client changes this (global) instance, it might be a
// good idea to move this instance creation inside of the
// "export default () => {}" function below (which runs individually
// for each client)
const api = axios.create({ baseURL: 'https://api.example.com' })

export default boot(({ app }) => {
  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each vue file

  app.config.globalProperties.$api = api
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API

  // BenCloudServer wraps JSON arrays returned by GET requests as {"data": [...]}
  // (JSON hijacking defense) and marks them with an X-Json-Envelope: data header.
  // Unwrap them here so callers still receive the plain array. Responses without the
  // header (e.g. from an older server) pass through unchanged.
  axios.interceptors.response.use((response) => {
    const envelope = response && response.headers && response.headers['x-json-envelope'];
    if (envelope === 'data' && response.data && typeof response.data === 'object'
        && Array.isArray(response.data.data)) {
      response.data = response.data.data;
    }
    return response;
  });

  axios.defaults.headers.common['uid'] = 'test@test.com';
  axios.defaults.headers.common['displayname'] = 'Local User';
  axios.defaults.headers.common['ismemberof'] = 'BenMAP_Users';
})

export { api }
