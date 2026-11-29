import {connect} from 'react-redux';

function MyInfoBox({name, bsNumber, email}) {
  return (
    <div id="settings-my-info">
      <div className="form-group">
        <span className="form-label">이름</span>
        <span className="settings-my-info-value">{name || '-'}</span>
      </div>
      <div className="form-group">
        <span className="form-label">학번</span>
        <span className="settings-my-info-value">{bsNumber || '-'}</span>
      </div>
      <div className="form-group">
        <span className="form-label">이메일</span>
        <span className="settings-my-info-value">{email || '-'}</span>
      </div>
      <p id="settings-my-info-notice">SNUCSE ID에서 가져온 정보입니다. 바꾸려면 SNUCSE ID에서 수정해 주세요. 수정한 내용은 다시 로그인하면 반영됩니다.</p>
    </div>
  );
}

function mapStateToProps(state) {
  const {name, bsNumber, email} = state.userInfo;
  return {name, bsNumber, email};
}

export default connect(mapStateToProps)(MyInfoBox);
