// pages/firstLogin/firstLogin.js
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
    var that = this;
    wx.login({
      success: res => {
        var that=this;
        var dataInfo= {
          appid:config.appid,
          js_code: res.code
        }
        wx.request({
          url: config.appletServer + '/appletLoginEndpoint/appletLogin',
          method: "POST",
          data: JSON.stringify(dataInfo),
          success: function(res){
            var data = res.data;
            // console.log(res.data);
            //通过code换取openId
            if(data.success){
             // console.log("成功")
              wx.setStorageSync("userInfo",res.data);
              wx.setStorageSync("openId",data.data.auOpenId);
              wx.setStorageSync("key",data.data.auSessionKey);
              wx.setStorageSync("unionId",data.data.auUnionid);
              that.setData({
                userInfo: res.data,
                hasUserInfo: true
              });

              var auId=data.data.auId;
             // console.log(auId)
              if(null!=auId){
                wx.reLaunch({
                  url: '../index/index',
                })
              }else{
                wx.navigateTo({
                  url: '../login/login',
                })
              }
            }else{
              wx.showModal({
                title: '提示',
                showCancel: false,
                content: data.message
              })
            }
          },
          fail:  function(res){
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: '请求超时！'
            })
          }
          });
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    });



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