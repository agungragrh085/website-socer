window.CONFIG = {
  DEFAULT_TROPHY: 'https://upload.wikimedia.org/wikipedia/en/e/e3/2022_FIFA_World_Cup.svg',
  DEFAULT_LOGO: 'https://cdn-icons-png.flaticon.com/512/53/53283.png',
  AVATAR_URL: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
  STORAGE_KEYS: {
    MATCHES: 'unwahas_matches_bracket_v1',
    BRACKET: 'unwahas_bracket_bracket_v1',
    FAVORITES: 'unwahas_favorites_v1',
    ADMIN_SESSION: 'unwahas_admin_session_v1'
  },
  ADMIN_PASSWORD: 'admin123'
};

window.APP_STATE = {
  matchesData: {},
  bracketData: [],
  favorites: [],
  isAdmin: false,
  currentMatchId: null,
  currentCategory: 'live',
  currentFormationTemplate: '4-3-3',
  tempFormation: { A: [], B: [] }
};
