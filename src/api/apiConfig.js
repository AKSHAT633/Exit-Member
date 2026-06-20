// =====================================================
//  API CONFIGURATION FILE
//  Yahan apni external API ka URL daal do
//  Jab API ready ho to EXTERNAL_API_URL mein URL bharo
//  Khaali rakhne par local server use hoga (as usual)
// =====================================================

const API_CONFIG = {

  // ─────────────────────────────────────────────────
  //  STEP 1: Apni API ka base URL yahan daal do
  //  Example: 'https://your-company-api.com'
  //           'http://192.168.1.10:8080'
  //  Khaali rakhne par → local server use hoga
  // ─────────────────────────────────────────────────
  EXTERNAL_API_URL: '',   // ← YAHAN URL DAAL DO

  // ─────────────────────────────────────────────────
  //  STEP 2: Login endpoint path (usually /auth/login)
  //  Apni API ke hisaab se change karo agar zaroorat ho
  // ─────────────────────────────────────────────────
  LOGIN_ENDPOINT: '/auth/login',

  // ─────────────────────────────────────────────────
  //  STEP 3: API response mein token aur user ka key
  //  kya naam hai? Neeche set karo.
  //  Example: agar response = { data: { token: '...', user: {...} } }
  //           to TOKEN_KEY = 'token', USER_KEY = 'user'
  // ─────────────────────────────────────────────────
  TOKEN_KEY: 'token',   // Response mein token ka field name
  USER_KEY:  'user',    // Response mein user object ka field name

};

export default API_CONFIG;
