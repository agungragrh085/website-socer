window.CONFIG = {
  DEFAULT_TROPHY: 'assets/img/trophy-default.svg',
  DEFAULT_LOGO: 'https://cdn-icons-png.flaticon.com/512/53/53283.png',
  AVATAR_URL: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
  STORAGE_KEYS: {
    MATCHES: 'unwahas_matches_bracket_v1',
    BRACKET: 'unwahas_bracket_bracket_v1',
    FAVORITES: 'unwahas_favorites_v1',
    ADMIN_SESSION: 'unwahas_admin_session_v1',
    CUSTOM_TROPHY: 'unwahas_custom_trophy_v1'
  },
  ADMIN_PASSWORD: 'admin123'
};

window.APP_STATE = {
  matchesData: {},
  bracketData: [],
  favorites: [],
  customTrophy: null,
  uiState: {},
  isAdmin: false,
  activePage: 'landing',
  currentMatchId: null,
  currentCategory: 'live',
  currentFormationTemplate: '4-3-3',
  tempFormation: { A: [], B: [] }
};
