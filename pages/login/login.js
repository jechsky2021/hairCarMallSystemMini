// pages/login/login.js
const config = require('../../utils/util.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },
//获取用户信息
getUserProfile(e) {
  wx.getUserProfile({
    desc: '展示用户信息', //  
    success: (res) => {
      var data = {
        wechatCode: config.appid,
        auOpenId: wx.getStorageSync("openId"),
        auUnionid: wx.getStorageSync("unionId"),
        auNickName: res.userInfo.nickName,
        auAvatarUrl: res.userInfo.avatarUrl,
        auCity: res.userInfo.city,
        auCountry: res.userInfo.country,
        auGender: res.userInfo.gender,
        auProvince: res.userInfo.province
      }
      wx.request({
        url: config.appletServer + '/appletLoginEndpoint/appletUserSave',
        method: "POST",
        data: JSON.stringify(data),
        success: function(res){
          wx.reLaunch({
            url: '../index/index',
          })
        },
        fail:  function(res){
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
        }
     });
      
    }
  });

  //如果session有该条信息 则不需要重新弹框
 
},
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})