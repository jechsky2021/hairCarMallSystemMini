var bizlogic = {
  // 本地登录测试地址 
  pictureServer: 'https://www.hairpa.com/v1.0/pictureServer',
  appletServer: 'https://www.hairpa.com/v1.0/appletServer'
    // pictureServer: 'http://106.14.20.120/v1.0/pictureServer',
    // appletServer: 'http://106.14.20.120/v1.0/appletServer',
    // pictureServer: 'http://py37364wh174.vicp.fun/pictureServer',
    // appletServer: 'http://py37364wh174.vicp.fun/appletServer'
};

  const accountInfo = wx.getAccountInfoSync();
  // console.log("获取appid:"+accountInfo.miniProgram.appId); // 小程序 appId
 
  const uuid = function () {
    var s = [];
    var hexDigits = "0123456789abcdef";
    for (var i = 0; i < 36; i++) {
      s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
    }
    s[14] = "4"; // bits 12-15 of the time_hi_and_version field to 0010
    s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1); // bits 6-7 of the clock_seq_hi_and_reserved to 01
    s[8] = s[13] = s[18] = s[23] = "-";
   
    var uuid = s.join("");
    return uuid
  };

module.exports = {
  appletServer: bizlogic.appletServer,
  pictureServer: bizlogic.pictureServer,
  appid:accountInfo.miniProgram.appId,
  uuid:uuid
};