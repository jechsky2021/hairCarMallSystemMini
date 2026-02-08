// pages/order/order-confirm/address-list.js
const config = require('../../../../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    addressList: []
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.getAddressList()
  },

  onLoad: function(){
    this.getAddressList()
 
  },


  getAddressList:function(){
    var requestData = {
      appid: config.appid,
      
      openId:wx.getStorageSync("openId")
    }
    // console.log("requestData:", requestData)
    var that = this
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletAddressEndPoint/loadAddressList',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log(data)
          if(data.success){
            var addressList = data.data
            // console.log("ffaddressList:", addressList)
            
            // 如果没有默认地址，将第一个地址设为默认
            if (addressList!=null && addressList.length > 0 && !addressList.some(item => item.aaDefault)) {
              addressList[0].aaDefault = true
            }
            
            that.setData({
              addressList: addressList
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
  // 删除按钮点击
  onDeleteTap: function (e) {

    const aaId = e.currentTarget.dataset.id    
    // console.log(aaId)
    wx.showModal({
      title: '删除地址',
      content: '确定要删除该收货地址吗？',
      success: (res) => {
        if (res.confirm) {
          
          this.deleteAddress(aaId)
        }
      }
    })
  },

  // 删除地址
  deleteAddress: function (aaId) {


    var that = this
    var requestData = {
      appid: config.appid,
      addressId:aaId,
      openId:wx.getStorageSync("openId")
    }
    
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletAddressEndPoint/deleteAddress',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log(data)
          if(data.success){
            
            let addressList = that.data.addressList
            const index = addressList.findIndex(item => item.aaId === aaId)
            
            if (index > -1) {
              // 如果删除的是默认地址，将第一个地址设为默认
              const isDefault = addressList[index].isDefault
              addressList.splice(index, 1)
              
              if (isDefault && addressList.length > 0) {
                addressList[0].aaDefault = true
              }
              
              that.setData({
                addressList: addressList
              })
              
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              })
            }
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

  // 添加新地址
  onAddTap: function () {
    wx.navigateTo({
      url: '/pages/order/order-confirm/address/edit/address'
    })
  },
  selectAddress:function(e){
    //选择当前地址
   // console.log(e.currentTarget.dataset.address)
    wx.showToast({
      titlen: 'success',
      duration: 1500,
      success: () => {
        // console.log("e.currentTarget.dadr =>ess:",e.currentTarget.dataset.address);
        
        // 获取当前地址列表
        let addressList = this.data.addressList;
        
        // 将当前选中的地址设置为默认地址
        const selectedAddress = e.currentTarget.dataset.address;
        addressList = addressList.map(item => ({
          ...item,
          aaDefault: item.aaId === selectedAddress.aaId
        }));
        
        // 保存为数组格式
        wx.setStorageSync('addressList', addressList)
        // 直接跳转到订单确认页面，确保无论从哪个页面进入都能正确到达
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/order/order-confirm/order-confirm'
          });
        }, 500)
      }
    })
  },
  // 设为默认地址
  onSetDefaultTap: function (e) {
    var that = this
    const address = e.currentTarget.dataset.address
    // console.log("address")
    // console.log(address)
    

    var requestData = {
      appid: config.appid,
      openId:wx.getStorageSync("openId"),
      addressId:address.aaId,
      aaDefault:address.aaDefault
    }
    // console.log(requestData)
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletAddressEndPoint/updateAddressDefault',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log(data)
          if(data.success){
             // 显示成功提示
            
            wx.showToast({
              title: '设置默认值成功',
              icon: 'success',
              duration: 1500,
              success: () => {
               // console.log("that.data.addressList",that.data.addressList);
                const addressList = that.data.addressList.map(item => ({
                  ...item,
                  aaDefault: item.aaId === address.aaId
                }))
                
                that.setData({
                  addressList: addressList
                })
               // console.log("addressList",addressList)
                // 保存到本地存储
                wx.setStorageSync('addressList', addressList)
                
                // 直接跳转到订单确认页面，确保无论从哪个页面进入都能正确到达
                setTimeout(() => {
                  wx.navigateTo({
                    url: '/pages/order/order-confirm/order-confirm'
                  });
                }, 500);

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
        fail: function(res){
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
        }
      })
    }, 1000);
  },
  
  // 编辑地址
  onEditTap: function (e) {

    const address = e.currentTarget.dataset.address
    
    wx.navigateTo({
      url: `/pages/order/order-confirm/address/edit/address?addressId=${address.aaId}`
    })
  }
})