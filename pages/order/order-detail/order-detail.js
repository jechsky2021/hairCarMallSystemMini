// pages/order/order-detail/order-detail.js
const config = require('../../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    order: {},
    orderStatus: '',
    statusDesc: '',
    actionButtons: [],
    showPaymentSelector: false,
    selectedPaymentMethod: 1 // 默认微信支付
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 首先检查URL参数中是否有完整的orderData
    // console.log('订单详情参数:', options);
    
    if (options.orderData) {
      try {
        const orderData = JSON.parse(decodeURIComponent(options.orderData));
        this.setOrderData(orderData);
        return;
      } catch (error) {
        console.error('解析orderData失败:', error);
      }
    }
    
    // 获取订单ID和orId
    const orderId = options.orderId || options.outTradeNo;
    const orId = options.orId;
    // console.log("orderid:", orderId, "orId:", orId);
    
    if (orId) {
      // 优先使用orId从本地存储获取订单数据
      if (this.getOrderFromStorage(orId)) {
        return;
      }
    } else if (orderId) {
      // 如果没有orId，尝试使用orderId
      if (this.getOrderFromStorage(orderId)) {
        return;
      }
    }
    
    // 如果本地没有，再调用API获取
    const apiOrderId = orId || orderId;
    if (apiOrderId) {
      this.getOrderDetail(apiOrderId);
    } else {
      // 如果没有订单ID，尝试从本地存储获取默认订单
      this.getOrderFromStorage();
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 页面显示时刷新订单数据
    //this.onLoad(this.options);
  },

  /**
   * 获取订单详情
   */
  getOrderDetail: function (orderId) {
    if (!orderId) {
      wx.showModal({
        title: '提示',
        showCancel: false,
        content: '订单outTradeNo不能为空！'
      });
      return;
    }

    var requestData = {
            appid: config.appid,
            outTradeNo: orderId
          };
         // console.log("requestData:", requestData);
          
          // 模拟异步加载数据
          setTimeout(() => {
            wx.request({
              url: config.appletServer + '/appletOrderEndPoint/queryOrderInfoByOutTradeNo',
              method: "POST",
              data: JSON.stringify(requestData),
              success: (res) => {
                var data = res.data;
                // console.log("getOrderDetailresdata:", data);
                if (data.success) {
                  // 使用setOrderData处理数据格式转换
                  this.setOrderData(data.data);
                } else {
                  //失败
                  wx.showModal({
                    title: '提示',
                    showCancel: false,
                    content: data.message
                  });
                }
              },
              fail: (res) => {
                wx.showModal({
                  title: '提示',
                  showCancel: false,
                  content: '请求超时！'
                });
              }
            });
          }, 1000);

  },

  /**
   * 从本地存储获取订单数据
   */
  getOrderFromStorage: function (orderId) {
    if (orderId) {
      // 从本地存储的订单列表中查找指定订单
      const orderList = wx.getStorageSync('orderList') || [];
      // 尝试同时使用orId和orOutTradeNo来查找订单
      const foundOrder = orderList.find(order => 
        order.orId === orderId || order.orOutTradeNo === orderId
      );
      
      if (foundOrder) {
        // console.log('从本地存储找到订单:', foundOrder);
        this.setOrderData(foundOrder);
        return true; // 找到订单
      }
      return false; // 未找到订单
    } else {
      // 如果没有订单ID，尝试获取当前订单
      const currentOrder = wx.getStorageSync('currentOrder');
      if (currentOrder) {
        this.setOrderData(currentOrder);
        return true;
      } else {
        this.showDefaultOrder();
        return false;
      }
    }
  },

  /**
   * 设置订单数据
   */
  setOrderData: function (order) {
    // 直接使用API返回的数据结构，不再进行转换
    // console.log("order:", order);
    
    // 格式化日期时间
    if (order.createTime) {
      order.createTime = this.formatDateTime(order.createTime);
    }
    if (order.payTime) {
      order.payTime = this.formatDateTime(order.payTime);
    }
    
    // 设置商品列表的id
    if (order.appletOrderDetailsVOList) {
      order.appletOrderDetailsVOList.forEach(item => {
        item.id = item.goodsDetailsId || item.goodsId;
      });
    }
    
    // 设置订单状态字符串
    const status = order.orPayState ? order.orPayState.toString() : "0";
    
    this.setData({
      order: order
    });
    
    //console.log("ordersetdata:", this.data.order);

    // 设置订单状态
    this.setOrderStatus(status);
    
    // 设置操作按钮
    this.setActionButtons(status);
  },
  
  /**
   * 格式化日期时间为yyyy-MM-dd HH:mm:ss格式
   */
  formatDateTime: function (dateString) {
    const date = new Date(dateString);
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  },

  /**
   * 设置订单状态
   */
  setOrderStatus: function (status) {
    let orderStatus = '';
    let statusDesc = '';
    
    switch (status) {
      case "0":
        orderStatus = '未支付';
        statusDesc = '请在30分钟内完成付款';
        break;
      case "1":
        orderStatus = '支付中';
        statusDesc = '支付中';
        break;
      case "2":
        orderStatus = '支付成功';
        statusDesc = '商家正在处理您的订单';
        break;
      case "3":
        orderStatus = '已退款';
        statusDesc = '已退款';
        break;
      case "4":
        orderStatus = '支付失败';
        statusDesc = '支付失败';
        break;
      case "5":
        orderStatus = '订单关闭';
        statusDesc = '订单关闭';
        break;
      case "6":
        orderStatus = '订单完成';
        statusDesc = '订单已完成';
        break;
      default:
        orderStatus = '未知状态';
        statusDesc = '';
    }
    
    this.setData({
      orderStatus: orderStatus,
      statusDesc: statusDesc
    });
  },

  /**
   * 设置操作按钮
   */
  setActionButtons: function (status) {
    let actionButtons = [];
    
    switch (status) {
      case '0':// 待付款
        actionButtons = [
          { id: 1, text: '取消订单', action: 'cancel' },
          { id: 2, text: '立即付款', action: 'pay' }
        ];
        break;
      case '1':// 支付中
        actionButtons = [
          { id: 3, text: '重新支付', action: 'pay' }
        ];
        break;
      case '2':// 支付成功
        actionButtons = [
          { id: 5, text: '查看物流', action: 'logistics' }
        ];
        break;
      case '3':// 已退款
        actionButtons = [
          { id: 6, text: '再次购买', action: 'rebuy' }
        ];
        break;
      case '4':// 支付失败
        actionButtons = [
          { id: 7, text: '重新支付', action: 'pay' },
          { id: 8, text: '取消订单', action: 'cancel' }
        ];
        break;
      case '5':// 订单关闭
        actionButtons = [
          { id: 9, text: '再次购买', action: 'rebuy' }
        ];
        break;
      case '6':// 订单完成
        actionButtons = [
          { id: 10, text: '再次购买', action: 'rebuy' }
        ];
        break;
      default:
        actionButtons = [];
    }
    
    this.setData({
      actionButtons: actionButtons
    });
  },

  /**
   * 显示默认订单数据
   */
  showDefaultOrder: function () {
    const defaultOrder = {
      orId: '1',
      orState: 3,
      CreateTime: '2023-01-01T12:00:00.000Z',
      orAddresseeName: '张三',
      orAddresseePhone: '13800138000',
      orAddresseeAddress: '北京市朝阳区建国路88号',
      appletorderDetailsvoList: [
        {
          goodsId: '1',
          goodsName: '测试商品',
          goodsDetailName: '规格1',
          goodsPrice: 100.00,
          goodsNumber: '1',
          goodsImage: ''
        }
      ],
      orAmount: 100.00
    };
    
    this.setOrderData(defaultOrder);
  },

  /**
   * 操作按钮点击事件
   */
  onActionTap: function (e) {
    const action = e.currentTarget.dataset.action;
    const order = this.data.order;
    
    // console.log("订单id是:", order.orOutTradeNo)
    
    if (!order) return;
    
    switch (action) {
      case 'pay':
        // 显示支付方式选择弹框
        this.setData({
          showPaymentSelector: true
        });
        break;
      case 'cancel':
        // 取消订单
        this.cancelOrder(order.orOutTradeNo);
        break;
      case 'confirm':
        // 确认收货
        this.confirmReceipt(order.orOutTradeNo);
        break;
      case 'rebuy':
        // 再次购买
        this.rebuy(order);
        break;
      case 'logistics':
        // 查看物流
        this.viewLogistics(order.orOutTradeNo);
        break;
      default:
        break;
    }
  },

  /**
   * 支付方式选择确认回调
   */
  onPaymentConfirm: function(e) {
    const { value: payStyle } = e.detail;
    const order = this.data.order;
    
    // 保存选择的支付方式
    this.setData({
      selectedPaymentMethod: payStyle,
      showPaymentSelector: false
    });
    
    // 调用立即付款接口，传递支付方式
    wx.showLoading({
      title: '正在处理...',
      mask: true
    });
    
    var requestData = {
      appid: config.appid,
      outTradeNo: order.orOutTradeNo,
      payStyle: payStyle // 传递支付方式
    };
    //console.log("重新支付requestData：", requestData);
    
    wx.request({
      url: config.appletServer + '/appletOrderEndPoint/duplicateUserOrder',
      method: "POST",
      data: JSON.stringify(requestData),
      success: (res) => {
        wx.hideLoading();
        
         const data = res.data;
         // console.log("支付结果:", res.data);
        
         if (data.success) {

           // 微信支付
            wx.requestPayment({
              'timeStamp': data.data.timeStamp,
              'nonceStr': data.data.nonceStr,
              'package': data.data.package,
              'signType': data.data.signType,
              'paySign': data.data.paySign,
              'success': (res) => {
                // console.log('支付成功:', res);
                // console.log('支付成功后跳转，订单号:', outTradeNo);
                
                // 支付成功后跳转到订单详情
                setTimeout(function() {
                  wx.navigateTo({
                    url: '/pages/order/order?type=all'
                  });
                }, 1500);
 
              },
              'fail': function (res) {
                // console.log('支付失败:', res);
                wx.showToast({
                  icon: "none",
                  title: "微信支付失败", //提示文字
                  duration: 2000, //显示时长
                  mask: true //是否显示透明蒙层，防止触摸穿透，默认：false 
                });
                
                wx.navigateTo({
                  url: '/pages/order/order?type=all'
                });

              },
              'complete': function (res) {
                // console.log('支付完成:', res);
              }
            });


        //   // 支付成功，更新订单状态并跳转到订单列表
        //   wx.showToast({
        //     title: '支付成功',
        //     icon: 'success',
        //     duration: 2000,
        //     success: () => {
        //       // 跳转到订单列表
        //       wx.switchTab({
        //         url: '/pages/order/order'
        //       });
        //     }
        //   });
        } else {
          // 支付失败
          wx.showModal({
            title: '支付失败',
            showCancel: false,
            content: data.message || '支付处理失败，请稍后重试'
          });
        }
      },
      fail: (res) => {
        wx.hideLoading();
        wx.showModal({
          title: '请求失败',
          showCancel: false,
          content: '网络异常，请稍后重试'
        });
      }
    });
  },

  /**
   * 支付方式选择取消回调
   */
  onPaymentCancel: function() {
    // 隐藏支付方式选择弹框
    this.setData({
      showPaymentSelector: false
    });
  },

  /**
   * 取消订单
   */
  cancelOrder: function (orderId) {
    wx.showModal({
      title: '取消订单',
      content: '确定要取消订单吗？',
      success: (res) => {
        if (res.confirm) {
          // 更新订单状态
          const orders = wx.getStorageSync('orderList') || [];
          const updatedOrders = orders.map(item => {
            if (item.id === orderId) {
              item.status = 'cancelled';
            }
            return item;
          });
          wx.setStorageSync('orders', updatedOrders);
          
          // 重新加载订单数据
          this.getOrderDetail(orderId);
          wx.showToast({
            title: '订单已取消',
            icon: 'success'
          });
        }
      }
    });
  },

  /**
   * 确认收货
   */
  confirmReceipt: function (orderId) {
    wx.showModal({
      title: '确认收货',
      content: '确定已经收到商品了吗？',
      success: (res) => {
        if (res.confirm) {
          // 更新订单状态
          const orders = wx.getStorageSync('orders') || [];
          const updatedOrders = orders.map(item => {
            if (item.id === orderId) {
              item.status = 'completed';
            }
            return item;
          });
          wx.setStorageSync('orders', updatedOrders);
          
          // 重新加载订单数据
          this.getOrderDetail(orderId);
          wx.showToast({
            title: '确认收货成功',
            icon: 'success'
          });
        }
      }
    });
  },

  /**
   * 再次购买
   */
  rebuy: function (order) {
    // 将商品添加到购物车
    const goodsList = order.appletOrderDetailsVOList;
    if (!goodsList || goodsList.length === 0) {
      wx.showToast({
        title: '没有可购买的商品',
        icon: 'none'
      });
      return;
    }
    
    let cart = wx.getStorageSync('cartItems') || [];
    
    goodsList.forEach(goods => {
      // 确保商品有必要的字段
      if (!goods.goodsId && !goods.goodsDetailsId) return;
      
      const goodsId = goods.goodsDetailsId || goods.goodsId;
      const goodsName = goods.goodsName || '未知商品';
      const goodsSpec = goods.goodsDetailName || '';
      const goodsPrice = goods.displayPrice || goods.goodsDetailPrice || goods.goodsPrice || 0;
      const goodsQuantity = goods.goodsNumber || 1;
      
      const existingItem = cart.find(item => 
        item.id === goodsId && item.spec === goodsSpec
      );
      
      if (existingItem) {
        // 如果商品已存在，增加数量
        existingItem.quantity += goodsQuantity;
      } else {
        // 如果商品不存在，添加到购物车
        cart.push({
          id: goodsId,
          name: goodsName,
          spec: goodsSpec,
          price: goodsPrice,
          quantity: goodsQuantity,
          image: goods.goodsImage || '',
          selected: true
        });
      }
    });
    
    wx.setStorageSync('cartItems', cart);
    
    // 跳转到购物车页面
    wx.switchTab({
      url: '/pages/cart/cart'
    });
    
    wx.showToast({
      title: '商品已加入购物车',
      icon: 'success'
    });
  },
  
  /**
   * 查看物流
   */
  viewLogistics: function (orderId) {
    // 显示物流信息提示
    wx.showToast({
      title: '查看物流',
      icon: 'none'
    });
    // 这里可以添加跳转到物流详情页面的逻辑
    // wx.navigateTo({
    //   url: '/pages/logistics/logistics?orderId=' + orderId
    // });
  },
  
  /**
   * 去我的订单
   */
  onGoToOrders: function () {
    wx.navigateTo({
      url: '/pages/order/order?type=all'
    });
  }
});