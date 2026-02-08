// pages/order/order-confirm.js
const config = require('../../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    addressInfo: {}, // 收货地址信息
    cartList: [], // 购物车商品列表
    remark: '', // 订单备注
    buttonUse:true,
    goodsTotal: 0, // 商品总价
    orderId: '', // 订单ID
    showPaymentSelector: false, // 支付选择器显示状态
    selectedPayStyle: 1, // 默认微信支付
    selectedPayName: '微信支付', // 默认支付方式名称
    auBookkeeping :false 
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   // console.log("options:", options);
    
    // 获取用户的 auBookkeeping 状态
    const userInfo = wx.getStorageSync("userInfo");
    const auBookkeeping = userInfo && userInfo.data.auBookkeeping === true;
   // console.log("用户 auBookkeeping 状态:", auBookkeeping);
    
    this.setData({
      auBookkeeping: auBookkeeping
    });
    
    // 优先从缓存获取参数
    let hasCacheData = false;
    
    // 从缓存获取购物车商品数据
    const cacheCartItems = wx.getStorageSync('confirmOrderCartItems');
    if (cacheCartItems) {
      try {
       // console.log("从缓存获取cartItems:", cacheCartItems);
        
        // 处理商品规格信息和价格格式化
        const processedGoods = cacheCartItems.map(item => {
          let specText = '';
          if (item.spec) {
            try {
              const specValues = item.specValues;
              specText = specValues;
            } catch (error) {
              console.error("解析商品规格失败:", error);
            }
          }
          return {
            ...item,
            specText: specText,
            price: parseFloat(item.price).toFixed(2),
            image: item.image // 确保图片信息被保留
          };
        });
        
        this.setData({
          cartList: processedGoods
        });
        this.calculatePrice();
        hasCacheData = true;
      } catch (error) {
        console.error("解析缓存cartItems失败:", error);
      }
    } 
    
    // 从缓存获取购买信息
    const cachePurchaseInfo = wx.getStorageSync('confirmOrderPurchaseInfo');
    if (!hasCacheData && cachePurchaseInfo) {
      try {
       // console.log("从缓存获取purchaseInfo:", cachePurchaseInfo);
        
        // 处理商品规格信息和价格格式化
        let processedGoods = [];
        if (cachePurchaseInfo) {
          let specText = '';
          if (cachePurchaseInfo.spec) {
            try {
              
              specText = cachePurchaseInfo.spec;
            } catch (error) {
              console.error("解析商品规格失败:", error);
            }
          }
          processedGoods = [{
            ...cachePurchaseInfo,
            specText: specText,
            price: parseFloat(cachePurchaseInfo.price).toFixed(2),
            image: cachePurchaseInfo.image // 确保图片信息被保留
          }];
        }
        
        this.setData({
          cartList: processedGoods
        });
        // 计算价格
        this.calculatePrice();
        hasCacheData = true;
      } catch (error) {
        console.error("解析缓存purchaseInfo失败:", error);
      }
    }
    
    // 如果没有从缓存获取到数据，显示错误提示
    if (!hasCacheData) {
      wx.showToast({
        title: '未获取到购买信息',
        icon: 'none'
      });
    }
    
    // 加载默认地址
    this.getDefaultAddress();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 页面显示时更新地址和优惠券信息
    // 重新获取最新的默认地址
    //this.getDefaultAddress();
    
    // 重新计算价格
    this.calculatePrice();
  },
  
  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 页面卸载时清除缓存数据，避免数据残留
    
  },

  /**
   * 获取购物车商品列表
   */
  getCartList(cartIds) {
    // 从本地存储获取购物车数据
    const cartData = wx.getStorageSync('cartItems') || [];

    const selectedGoods = cartData.filter(item => cartIds.includes(item.id) );
    
    // 处理商品规格信息和价格格式化
    const processedGoods = selectedGoods.map(item => {
      let specText = '';
      if (item.spec) {
        try {
          specText = item.spec;
        } catch (error) {
          console.error("解析商品规格失败:", error);
        }
      }
      return {
        ...item,
        specText: specText,
        price: parseFloat(item.price).toFixed(2),
        image: item.image // 确保图片信息被保留
      };
    });
    
   // console.log("processedGoods:", processedGoods)
    
    this.setData({
      cartList: processedGoods
    });
    
    // 计算价格
    this.calculatePrice();
  },

  /**
   * 获取默认地址
   */
  getDefaultAddress() {
   // console.log("wx.getStorageSync('addressList'):", wx.getStorageSync('addressList'));
    // 从本地存储获取地址列表
    const addressList = wx.getStorageSync('addressList') || [];
    const defaultAddress = addressList.find(item => item.aaDefault) || {};
   // console.log("defaultAddress:", defaultAddress);
    
    // 如果缓存中有地址列表且有默认地址，就使用缓存中的默认地址
    if (addressList.length > 0 && Object.keys(defaultAddress).length > 0) {
      this.setData({
        addressInfo: defaultAddress
      });
     // console.log("使用缓存中的默认地址");
    } else {
      // 缓存中没有地址或没有默认地址，调用接口获取默认地址
      var requestData = {
        appid: config.appid,
        openId: wx.getStorageSync("openId")
      };
     // console.log("requestData:", requestData);
      
      // 模拟异步加载数据
      setTimeout(() => {
        wx.request({
          url: config.appletServer + '/appletAddressEndPoint/findAppletAddressIsDefault',
          method: "POST",
          data: JSON.stringify(requestData),
          success: (res) => {
            var data = res.data;
            // console.log("morendizhidata:", data);
            if (data.success) {
              this.setData({
                addressInfo: data.data
              });
               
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
    }
  },

  /**
   * 计算价格
   */
  calculatePrice() {
    const { cartList } = this.data;
    // console.log("cartList:", cartList)

    // 计算商品总价
    const goodsTotal = cartList.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  
    this.setData({
      goodsTotal: parseFloat(goodsTotal).toFixed(2)
    });
  },

  /**
   * 选择收货地址
   */
  onSelectAddress() {
    // 跳转到地址选择页面
    wx.navigateTo({
      url: '/pages/order/order-confirm/address/list/address-list'
    });
  },

  /**
   * 备注输入
   */
  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    });
  },
  
  /**
   * 支付选择确认
   */
  onPaymentConfirm(e) {
    const { value, name } = e.detail;
    
    // console.log('选择支付方式:', value, name);
    
    // 更新选中的支付方式
    this.setData({
      selectedPayStyle: value,
      selectedPayName: name,
      showPaymentSelector: false
    });
    
    // 调用实际提交订单方法
    this.submitOrderWithPayment(value);
  },
  
  /**
   * 支付选择取消
   */
  onPaymentCancel() {
    // console.log('取消支付选择');
    // 重新启用按钮
    this.setData({
      showPaymentSelector: false,
      buttonUse: true
    });
  },

  /**
   * 提交订单 - 显示支付选择器
   */
  onSubmitOrder() {
    
    if(!this.data.buttonUse){
      wx.showToast({
        title: '请勿重复点击提交',
        icon: 'none'
      });
      return ;
    }
    const { addressInfo, cartList, remark } = this.data;
    
    // 验证是否选择了地址
    if (!addressInfo.aaName || !addressInfo.aaPhone || !addressInfo.aaAddress) {
      wx.showToast({
        title: '请选择收货地址',
        icon: 'none'
      });
      return;
    }
    
    // 验证是否有商品
    if (cartList.length === 0) {
      wx.showToast({
        title: '请选择商品',
        icon: 'none'
      });
      return;
    }
    
    // // 验证cartList中的商品是否包含image字段
    // console.log('cartList商品数据:', cartList);
    const orderDetailsList = [];
    for(var i = 0;i<cartList.length;i++){
      const orderDetail = {};
      orderDetail["goodsId"] = cartList[i].id;
      orderDetail["buyNumber"] = cartList[i].quantity;
      orderDetail["goodsDetailsId"] = cartList[i].spec;
      orderDetailsList.push(orderDetail);
    }
    // console.log("orderDetailsList:",orderDetailsList)
    
    // 保存订单数据到本地
    this.setData({
      orderDetailsList: orderDetailsList,
      orderRemark: remark
    });
    
    // 禁用按钮，防止重复提交
    this.setData({
      buttonUse: false
    });
    
    // 显示支付选择器
    this.setData({
      showPaymentSelector: true
    });
  },
  
  /**
   * 提交订单 - 实际提交
   */
  submitOrderWithPayment(payStyle) {
    const that = this;
    const { addressInfo, orderDetailsList, orderRemark, cartList, goodsTotal } = this.data;


    // 创建订单数据
    const orderData = {
      appid: config.appid,
      openId:wx.getStorageSync("openId"),
      shipStyle: 1,   //0物流方式 1同城配送
      userName:addressInfo.aaName,
      userPhone:addressInfo.aaPhone,
      userAddress:addressInfo.aaAddress,
      appletCreateOrderDetailVOList: orderDetailsList,
      remark: orderRemark,
      payStyle: payStyle   //1为微信支付 2为赊账
    };
    // console.log('提交订单数据:', orderData)
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletOrderEndPoint/createUserOrder',
        method: "POST",
        data: JSON.stringify(orderData),
        success: function(res){
          var data = res.data;
          // console.log('创建订单成功:', data)
          if(data.success){

            if (payStyle === 1) {
              // 保存订单号，确保在嵌套回调中可访问
              const outTradeNo = data.data.outTradeNo;
              //console.log('订单号:', outTradeNo);

              // 微信支付
              wx.requestPayment({
                'timeStamp': data.data.timeStamp,
                'nonceStr': data.data.nonceStr,
                'package': data.data.package,
                'signType': data.data.signType,
                'paySign': data.data.paySign,
                'success': function (res) {
                  // console.log('支付成功:', res);
                  // console.log('支付成功后跳转，订单号:', outTradeNo);


                  // 支付成功后跳转到订单详情
                  setTimeout(function () {
                    wx.navigateTo({
                      url: '/pages/order/order-detail/order-detail?outTradeNo=' + outTradeNo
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

                  // 支付失败跳转到订单列表页面
                  wx.navigateTo({
                    url: '/pages/order/order?type=all'
                  });

                },
                'complete': function (res) {
                 // console.log('支付完成:', res);
                }
              });


            }
            else {
              const outTradeNo = data.data.outTradeNo;

              // 赊账支付成功，更新用户额度信息
              const userInfo = wx.getStorageSync("userInfo");
              const userinfodata = userInfo.data;
              if (userinfodata) {
                const paymentAmount = parseFloat(goodsTotal);
                userinfodata.auBookkeepingMoney = userinfodata.auBookkeepingMoney - paymentAmount;
                userinfodata.auBookkeepingUseMoney = userinfodata.auBookkeepingUseMoney + paymentAmount;
                wx.setStorageSync("userInfo", userInfo);
                // console.log('赊账支付成功，更新用户额度信息:', userinfodata);
              }

              setTimeout(function () {
                wx.navigateTo({
                  url: '/pages/order/order-detail/order-detail?outTradeNo=' + outTradeNo
                });
              }, 1500);

            }


            // 清除已购买商品
            let allCartList = wx.getStorageSync('cartItems') || [];

            // 构建已购买商品的标识列表，考虑商品是否有规格
            const purchasedItems = cartList.map(item => {
              return {
                id: item.id,
                spec: item.spec, // 规格信息，可能为空或不存在
                hasSpec: !!item.spec // 判断是否有规格
              };
            });

            // 根据商品是否有规格来筛选购物车
            allCartList = allCartList.filter(cartItem => {
              return !purchasedItems.some(purchased => {
                // 检查当前商品是否在已购买列表中
                if (purchased.hasSpec) {
                  // 如果购买的商品有规格，则需要同时匹配ID和规格
                  return purchased.id === cartItem.id && purchased.spec === cartItem.spec;
                } else {
                  // 如果购买的商品没有规格，则只需要匹配ID
                  return purchased.id === cartItem.id && !cartItem.spec;
                }
              });
            });

            wx.setStorageSync('cartItems', allCartList);

            // 清除临时选择的地址
            wx.removeStorageSync('selectedAddress');
            wx.removeStorageSync('confirmOrderCartItems');
            wx.removeStorageSync('confirmOrderPurchaseInfo');


          }else{
            wx.showModal({
              title: '提示',
              content: data.message
            })

             // 支付失败跳转回购物车
             wx.navigateTo({
              url: '/pages/cart/cart'
            });

          }
        },
        fail:  function(res){
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
          that.setData({
            buttonUse: true
          });
        }
        
      })
      }, 1000);

   

    // // 验证orderData中的商品是否包含image字段
    // console.log('orderData中的商品数据:', orderData.cartList);
    
    // // 保存订单数据到本地存储（实际项目中应调用接口保存到服务器）
    // let orderList = wx.getStorageSync('orderList') || [];
    // orderList.unshift(orderData);
    // wx.setStorageSync('orderList', orderList);
    
    
    
    // console.log("orderData:", orderData)
    // // 跳转到支付页面，传递完整的订单数据
    // wx.navigateTo({
    //   url: `/pages/order/pay/pay?orderData=${encodeURIComponent(JSON.stringify(orderData))}`
    // });
  }
});
