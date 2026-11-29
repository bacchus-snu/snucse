import createReactClass from 'create-react-class';
import {Link} from 'react-router-dom';
import {connect} from 'react-redux';

import {DataCon, Url, UserLevel} from '../../utils';

const LOGOUT_TIMEOUT_MS = 5000;

const TopMenu = createReactClass({
  handleLogout(event) {
    event.preventDefault();
    const forget = () => {
      localStorage.removeItem('snucsesession');
      location.href = '/login?logged_out=1';
    };
    DataCon.postDataToServer(Url.getUrl('/auth/session'), 'DELETE', null, {redirectOn401: false, timeoutMs: LOGOUT_TIMEOUT_MS}).then(forget).catch(forget);
  },

  render() {
    switch (this.props.userLevel) {
      case UserLevel.REGULAR:
        return (
          <header id="header">
            <div id="header-container">
              <div id="logo-container">
                <Link id="logo" to="/">SNUCSE</Link>
              </div>
              <a
                id="top-menu-github-link"
                href="https://github.com/snucse/snucse"
                target="_blank"
                rel="noopener noreferrer"
                >
                GitHub
              </a>
              <a id="logout-link" href="#" onClick={this.handleLogout}>로그아웃</a>
              <Link id="top-menu-activity-button" to={`/activities`}>활동</Link>
              <Link id="search-link" to={`/search`}>검색</Link>
            </div>
          </header>
        );

      default:
        return (
          <header id="header">
            <div id="header-container">
              <div id="logo-container">
                <Link id="logo" to="/">SNUCSE</Link>
              </div>
              <a
                id="top-menu-github-link"
                href="https://github.com/snucse/snucse"
                target="_blank"
                rel="noopener noreferrer"
                >
                GitHub
              </a>
              <a id="logout-link" href="#" onClick={this.handleLogout}>로그아웃</a>
            </div>
          </header>
        );
    }
  }
});

function mapStateToProps(state) {
  return {
    userLevel: state.userInfo.userLevel
  };
}

export default connect(mapStateToProps)(TopMenu);
