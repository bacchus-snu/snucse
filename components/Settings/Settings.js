import createReactClass from 'create-react-class';

import ProfileImageSettingBox from './ProfileImageSettingBox';
import MyInfoBox from './MyInfoBox';

import '../../stylesheets/settings.styl';

const Settings = createReactClass({
  render() {
    return (
      <div id="settings">
        <h5 id="settings-title">정보 변경</h5>
        <ProfileImageSettingBox/>
        <br/>
        <MyInfoBox/>
      </div>
    );
  }
});

export default Settings;
