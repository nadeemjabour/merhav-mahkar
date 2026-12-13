// Generated from server/login-background.mts by npm run compile.
export const loginBackgroundMarkup = '<div class="login-background" aria-hidden="true"></div>';
export const loginBackgroundStyle = `
body.login-photo-page { background:#eff3f8; }
:root[data-theme="dark"] body.login-photo-page { background:#172031; }
.login-background {
  position:fixed; inset:0; z-index:-1; pointer-events:none;
  background:#eff3f8 url('/media/login-bg.jpg') center / cover no-repeat;
}
.login-background::after {
  content:""; position:absolute; inset:0; background:rgba(255,255,255,.38);
}
:root[data-theme="dark"] .login-background::after { background:rgba(14,25,43,.86); }
`;
