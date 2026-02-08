// pages/order/order-confirm/address.js
const config = require('../../../../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    form: {
      aaId: '',
      aaName: '',
      aaPhone: '',
      aaAddress: '',
      aaDefault: false
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 如果有addressId参数，说明是编辑地址
    if (options.addressId) {
      this.loadAddressData(options.addressId)
    }
  },

  // 加载地址数据（编辑模式）
  loadAddressData: function (addressId) {

    var that = this
    var requestData = {
      appid: config.appid,
      addressId:addressId,
    }
    
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletAddressEndPoint/findAddressById',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log(data)
          if(data.success){
            
            that.setData({
              form: data.data
            })
          }else{
            //失败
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
      })
    }, 1000);

  },

  // 收货人姓名输入
  onNameInput: function (e) {
    this.setData({
      'form.aaName': e.detail.value
    })
  },

  // 手机号输入
  onPhoneInput: function (e) {
    this.setData({
      'form.aaPhone': e.detail.value
    })
  },

  // 详细地址输入
  onAddressInput: function (e) {
    this.setData({
      'form.aaAddress': e.detail.value
    })
  },

  // 设为默认地址开关变化
  onDefaultChange: function (e) {
    this.setData({
      'form.aaDefault': e.detail.value
    })
  },

  // 表单验证
  validateForm: function () {
    const { aaName, aaPhone, aaAddress } = this.data.form
    // console.log(this.data.form)
    if (!aaName.trim()) {
      wx.showToast({ title: '请输入收货人姓名', icon: 'none' })
      return false
    }
    
    // 手机号验证
    const phoneReg = /^1[3-9]\d{9}$/
    if (!phoneReg.test(aaPhone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return false
    }
    
    if (!aaAddress.trim()) {
      wx.showToast({ title: '请输入详细地址', icon: 'none' })
      return false
    }
    
    return true
  },

  // 提交表单
  onSubmit: function () {
    if (!this.validateForm()) return
    
    const { form } = this.data
  
    // console.log("form")
    //console.log(form)
    // 保存到本地存储
    var requestData = {
      appid: config.appid,
      openId:wx.getStorageSync("openId"),
      addressId:form.aaId,
      name:form.aaName,
      phone:form.aaPhone,
      address:form.aaAddress,
      isDefault:form.aaDefault
    }
    // console.log(requestData)
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletAddressEndPoint/saveOrUpdateAddress',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log(data)
          
          if(data.success){
             // 显示成功提示
            wx.showToast({
              title: '地址保存成功',
              icon: 'success',
              duration: 1500,
              success: () => {
                // 返回上一页
                setTimeout(() => {
                  wx.navigateBack()
                }, 1500)
              }
            })
          }else{
            //失败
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
      })
    }, 1000);
    
    
   
  }
})