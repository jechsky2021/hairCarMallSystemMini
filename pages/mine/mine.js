// pages/mine/mine.js
const config = require('../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    userInfo: {
    },
    customerPhone: "",
    customerPhones: [] // 客服电话数组
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 可以在这里从服务器或本地存储获取用户信息
    //this.getMyInfo();

    const userinfo = wx.getStorageSync("userInfo");
    // console.log("userinfo:", userinfo.data);
    this.setData({
      userInfo: userinfo.data
    })
    this.loadCustomerPhone();

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    
  },

  /**
   * 编辑用户名称
   */
  onEditUserName() {
    const currentName = this.data.userInfo.auNickName;
    
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm && res.content) {
          const newName = res.content.trim();
          if (newName && newName !== currentName) {
            // 调用 saveUser 方法保存新昵称
            this.saveUser(newName);
          }
        }
      }
    });
  },

   loadCustomerPhone() {
    var that = this;
 
    var requestData = {
      appid: config.appid
    }
    //console.log("requestData:",requestData);
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletCustomerServiceEndPoint/loadCustomerService',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function (res) {
          var data = res.data;
          // console.log("data:",data);
          if (data.success) {

            // 提取所有客服电话
            const phones = data.data.map(item => item.csiPhone);
           // console.log("phones:",phones)
            that.setData({
              customerPhones: phones,
              customerPhone: phones.length > 0 ? phones[0] : "" // 保留第一个电话作为默认显示
            })

          } else {
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: data.message
            })
            that.setData({
              loading: false
            })
          }
        },
        fail: function (res) {
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
          that.setData({
            loading: false
          })
        }
      })
    }, 1000);
  },

  saveUser(auNickName) {
    var that = this;
    // 检查昵称是否为空
    if (!auNickName) {
      wx.showModal({
        title: '提示',
        showCancel: false,
        content: '请输入昵称！'
      })
      return;
    }

    var requestData = {
      appid: config.appid,
      openId: wx.getStorageSync("openId"),
      nickName: auNickName
    }
    //console.log(requestData)
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletLoginEndpoint/appletUserSaveNickName',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function (res) {
          var data = res.data;
          // console.log(data)
          if (data.success) {
            // 更新本地用户信息
            const userInfo = wx.getStorageSync("userInfo");
            userInfo.data.auNickName = auNickName;
            wx.setStorageSync("userInfo", userInfo);
            
            // 更新页面显示
            that.setData({
              userInfo: userInfo.data
            });
            
            wx.showToast({
              title: '昵称修改成功',
              icon: 'success'
            });

          } else {
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: data.message
            })
            that.setData({
              loading: false
            })
          }
        },
        fail: function (res) {
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
          that.setData({
            loading: false
          })
        }
      })
    }, 1000);
  },


  /**
   * 我的订单
   */
  onMyOrder() {
    // 跳转到订单列表页面，显示全部订单
    wx.navigateTo({
      url: '/pages/order/order?type=all'
    })
  },
  
  /**
   * 订单状态点击事件
   */
  onOrderState(e) {
    const state = e.currentTarget.dataset.state;
    let stateText = '';
    
    switch (state) {
      case 'pending':
        stateText = '待付款';
        break;
      case 'paid':
        stateText = '待发货';
        break;
      case 'shipped':
        stateText = '待收货';
        break;
      case 'completed':
        stateText = '已完成';
        break;
      default:
        stateText = '全部订单';
    }
    
    // 跳转到订单列表页面，显示对应状态的订单
    wx.navigateTo({
      url: `/pages/order/order?type=${state}&title=${stateText}`
    })
  },
  
  /**
   * 收货地址列表
   */
  onAddressList() {
    wx.navigateTo({
      url: '/pages/order/order-confirm/address/list/address-list'
    })
  },

  /**
   * 在线客服
   */
  onOnlineService() {
    wx.showToast({
      title: '在线客服',
      icon: 'none'
    })
  },

  /**
   * 拨打客服电话
   */
  onCallPhone() {
    const phones = this.data.customerPhones;
    
    if (phones.length === 0) {
      wx.showToast({
        title: '客服电话未设置',
        icon: 'none'
      });
      return;
    }
    
    if (phones.length === 1) {
      // 只有一个电话，直接拨打
      wx.makePhoneCall({
        phoneNumber: phones[0]
      });
    } else {
      // 多个电话，显示选择器
      wx.showActionSheet({
        itemList: phones,
        success: (res) => {
          const selectedPhone = phones[res.tapIndex];
          wx.makePhoneCall({
            phoneNumber: selectedPhone
          });
        }
      });
    }
  },

  /**
   * 联系电话
   */
  onPhoneCall() {
    wx.makePhoneCall({
      phoneNumber: this.data.userInfo.phone
    })
  },

  /**
   * 关于我们
   */
  onAboutUs() {
    wx.showModal({
      title: '关于我们',
      content: '美业小程序 v1.0.0\n\n专注于提供优质的美容美发产品和服务',
      showCancel: false
    })
  },

  /**
   * 设置
   */
  onSettings() {
    wx.showToast({
      title: '设置',
      icon: 'none'
    })
  }
})