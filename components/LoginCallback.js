import {useCallback, useEffect, useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';

import {DataCon, Url} from '../utils';
import ConsentText from './ConsentText';

import '../stylesheets/login.styl';

const GENERIC_FAILURE = {message: '로그인 중 문제가 생겼습니다. 다시 시도해 주세요.', permanent: false};
const EXPIRED_FAILURE = {message: '로그인 시간이 지났습니다. 다시 로그인해 주세요.', permanent: false};
const REFUSALS = new Map([
  ['taken', {message: '이 아이디와 같은 이름의 스누씨 프로필이 이미 있습니다.', permanent: true}],
  ['not_major', {message: '스누씨 가입은 SNUCSE ID에서 컴퓨터공학부 주전공 그룹에 속한 분만 할 수 있습니다.', permanent: true}],
  ['barred', {message: '이 계정은 사용할 수 없습니다.', permanent: true}]
]);

const SIGN_IN_FRAGMENT = /^#ticket=([\w-]{1,128})(&consent=1)?$/;
const REFUSAL_FRAGMENT = /^#error=([\w-]+)$/;
const CALLBACK_PATH = '/login/callback';
const EXCHANGE_TIMEOUT_MS = 20000;

// Acts only on the exact fragments the API writes; any other fragment posts
// nothing, because a posted ticket is spent whatever the answer.
function parseFragment(hash) {
  const signIn = SIGN_IN_FRAGMENT.exec(hash);
  if (signIn) {
    return {kind: signIn[2] ? 'consent' : 'exchange', ticket: signIn[1]};
  }
  const refusal = REFUSAL_FRAGMENT.exec(hash);
  return {kind: 'refused', failure: (refusal && REFUSALS.get(refusal[1])) || GENERIC_FAILURE};
}

function explainFailure(err) {
  if (err?.status === 401) {
    return Promise.resolve(EXPIRED_FAILURE);
  }
  if (err?.status === 403) {
    return err.json()
      .then(body => REFUSALS.get(body?.error) || GENERIC_FAILURE)
      .catch(() => GENERIC_FAILURE);
  }
  return Promise.resolve(GENERIC_FAILURE);
}

// Only a path of this origin is followed: "//host" and "/\host" name another one.
function takeEntryPath() {
  const path = sessionStorage.getItem('entrypath');
  sessionStorage.removeItem('entrypath');
  return path && /^\/(?![/\\])\S*$/.test(path) ? path : '/';
}

function LoginFrame({children}) {
  return (
    <div id="login-background">
      <div id="login-box-container">
        <h2 id="login-box-title">SNUCSE Login</h2>
        <div id="login-box">
          {children}
        </div>
      </div>
    </div>
  );
}

function Working() {
  return (
    <LoginFrame>
      <p id="login-callback-message" role="status">로그인하는 중입니다.</p>
    </LoginFrame>
  );
}

function Failure({message, permanent}) {
  return (
    <LoginFrame>
      <p id="login-callback-message" role="alert">{message}</p>
      <p id="login-box-notice">
        {permanent ? 'contact@bacchus.snucse.org 로 문의해 주세요.' : '문제가 계속되면 contact@bacchus.snucse.org 로 연락해 주세요.'}
      </p>
      <div id="login-button-container">
        <Link id="login-button" to="/login">로그인 화면으로 돌아가기</Link>
      </div>
    </LoginFrame>
  );
}

function Consent({onAgree}) {
  return (
    <div id="privacy-consent-background">
      <main id="privacy-consent-page">
        <h1 id="privacy-consent-title">SNUCSE</h1>
        <ConsentText/>
        <div id="privacy-consent-actions">
          <button type="button" onClick={onAgree}>동의하고 계속</button>
          <Link to="/login">동의하지 않음</Link>
        </div>
      </main>
    </div>
  );
}

export default function LoginCallback() {
  const navigate = useNavigate();
  const [arrival] = useState(() => parseFragment(window.location.hash));
  const [view, setView] = useState(() => {
    if (arrival.kind === 'refused') {
      return {kind: 'failed', ...arrival.failure};
    }
    return {kind: arrival.kind === 'consent' ? 'consent' : 'working'};
  });
  const startedRef = useRef(false);
  const postedRef = useRef(false);

  const exchange = useCallback((ticket, consent) => {
    if (postedRef.current) {
      return;
    }
    postedRef.current = true;

    const body = consent ? {ticket, consent: true} : {ticket};
    DataCon.postDataToServer(Url.getUrl('/auth/oidc/exchange'), 'POST', body, {redirectOn401: false, timeoutMs: EXCHANGE_TIMEOUT_MS})
      .then(data => {
        if (typeof data?.accessToken !== 'string' || data.accessToken === '') {
          throw new TypeError('The answer holds no access token');
        }
        localStorage.setItem('snucsesession', data.accessToken);
        navigate(takeEntryPath(), {replace: true});
        return null;
      })
      .catch(explainFailure)
      .then(failure => {
        if (failure) {
          setView({kind: 'failed', ...failure});
        }
        return null;
      });
  }, [navigate]);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;

    window.history.replaceState(window.history.state, '', CALLBACK_PATH);
    if (arrival.kind === 'exchange') {
      exchange(arrival.ticket, false);
    }
  }, [arrival, exchange]);

  const agree = () => {
    setView({kind: 'working'});
    exchange(arrival.ticket, true);
  };

  switch (view.kind) {
    case 'consent':
      return <Consent onAgree={agree}/>;
    case 'failed':
      return <Failure message={view.message} permanent={view.permanent}/>;
    default:
      return <Working/>;
  }
}
