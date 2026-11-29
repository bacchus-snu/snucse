import {useSearchParams} from 'react-router-dom';
import {Url} from '../utils';

import '../stylesheets/login.styl';

export default function Login() {
  const [searchParams] = useSearchParams();
  const loggedOut = searchParams.get('logged_out') === '1';

  return (
    <div id="login-background">
      <div id="login-box-container">
        <div id="login-github">
          <a
            href="https://github.com/snucse/snucse"
            target="_blank"
            className="login-github-link"
            rel="noopener noreferrer"
            >
            GitHub
          </a>
        </div>
        <h2 id="login-box-title">SNUCSE Login</h2>
        <div id="login-box">
          <h3 id="login-box-header">Welcome! :D</h3>
          <div id="login-button-container">
            <a id="login-button" href={Url.getUrl('/auth/oidc/start')}>SNUCSE ID로 로그인</a>
          </div>
          {loggedOut ? (
            <p id="login-box-logged-out">
              <a href="https://id.snucse.org/o/session/end" target="_blank" rel="noopener noreferrer">SNUCSE ID에서도 로그아웃</a>
            </p>
          ) : null}
          <p id="login-box-notice">
            SNUCSE ID와의 연동 과정에서 예전 스누씨 프로필이나 로그인에 문제가 있으면 contact@bacchus.snucse.org 로 연락해 주세요.
          </p>
          <section id="login-box-footer">
            <a className="login-box-footer-link" href="https://id.snucse.org/password" target="_blank" rel="noopener noreferrer">SNUCSE ID 비밀번호 찾기</a>
            <a className="login-box-footer-link" href="https://www.snu.ac.kr/personal_information" target="_blank" rel="noopener noreferrer">개인정보 처리방침</a>
          </section>
        </div>
      </div>
    </div>
  );
}
