// pages/goods/detail/detail.js
const config = require('../../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    goodsDetail: null,      //商品详情
    currentTab: 0,
    quantity: 1,            //数量
    showSpecModal: false,  //规格遮盖框
    maxStock: 0,           //商品库存
    selectedSku: null     //选中的子规格
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 从url参数获取商品id
 
    const goodsId = options.gsId
    const type = options.type
    if (goodsId) {
      // 加载商品详情
      this.loadGoodsDetails(goodsId,type)
    }
  },

  loadGoodsDetails: function(goodsId,type){
    var that = this
    var requestData = {
      appid: config.appid,
      goodsId: goodsId
    }
    wx.request({
      url: config.appletServer + '/appletGoodsEndPoint/selectGoodsDetailsById',
      method: "POST",
      data: JSON.stringify(requestData),
      success: function(res){
        var data = res.data;
        // console.log(data)
        if(data.success){
          //赋值
          var orderDetails = data.data
          //console.log("orderDetails:",orderDetails)
          if(orderDetails!=null){
            // 拼接图片服务器地址
            const mainImage = config.pictureServer + orderDetails.gsImageFile;
            const otherImages = orderDetails.gsOtherImageFile?.split(',').map(img => config.pictureServer + img);
            
            var imagesData = otherImages;
            // console.log(imagesData)
            let hasSpecs = false
            
            if(orderDetails.goodsDetails!=null && orderDetails.goodsDetails.length>0){
              hasSpecs = true
            } 
            
            var detail = {
          id: orderDetails.gsId,
          name: orderDetails.gsName,
          price: orderDetails.gsPrice,
          images: otherImages,
          description: orderDetails.gsDetail,
          hasSpecs: hasSpecs,
          skus: orderDetails.goodsDetails,
          gsImageFile: mainImage,
          salesNum: orderDetails.gsSalesNum || 0,
          gsStock: orderDetails.gsStock || 0,
          gsMultiple: orderDetails.gsMultiple || 1,
        }
           // console.log(detail)
            
            that.setData({
              goodsDetail: detail,
              quantity: detail.gsMultiple || 1,
              maxStock: orderDetails.gsStock,
              goodsDetailImages:imagesData,
              hasData: hasSpecs // 赋值hasData为true
            })
            
            if(hasSpecs){
              if(type==='cart'){
                that.setData({
                  showSpecModal:true
                })
              }
            }
            
      
            //更新点击的值
          }else{
            // 如果没有找到商品，显示错误提示
            wx.showToast({
              title: '商品不存在',
              icon: 'none'
            })
            
            // 返回上一页
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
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
    })
  },
  /**
   * 加载商品详情
   */
  loadGoodsDetail: function (goodsId) {

    
    var that = this
    var orderDetails = wx.getStorageSync("orderDetails")
    // var orderDetails = await this.updateGoodsClick(goodsId)
    // console.log("orderDetails:",orderDetails)
    if(orderDetails!=null){
        // 拼接图片服务器地址
        const mainImage = config.pictureServer + orderDetails.gsImageFile;
        const otherImages = orderDetails.gsOtherImageFile.split(',').map(img => config.pictureServer + img);
        
        var imagesData = otherImages;
        // console.log(imagesData)
        let hasSpecs = false
        
        if(orderDetails.goodsDetails){
          hasSpecs = true
        } 
        
        var detail = {
          id: orderDetails.gsId,
          name: orderDetails.gsName,
          price: orderDetails.gsPrice,
          images: otherImages,
          description: orderDetails.gsDetail,
          hasSpecs: hasSpecs,
          skus: orderDetails.goodsDetails,
          gsImageFile: mainImage,
          gsStock: orderDetails.gsStock,
          gsMultiple: orderDetails.gsMultiple || 1
        }
      // console.log("detail:",detail)
      that.setData({
        goodsDetail: detail,
        quantity: detail.gsMultiple || 1,
        maxStock: orderDetails.gsStock,
        goodsDetailImages:imagesData,
        hasData: hasSpecs // 赋值hasData为true
      })

      //更新点击的值
      
      
    }else{
      // 如果没有找到商品，显示错误提示
      wx.showToast({
        title: '商品不存在',
        icon: 'none'
      })
      
      // 返回上一页
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },



  /**
   * 处理数量变化事件（来自数量选择器组件）
   */
  onQuantityChange: function (e) {
    const value = e.detail.value
    this.setData({
      quantity: value
    })
  },



  /**
   * 添加到购物车
   */
  addToCart: function () {
    const goodsDetail = this.data.goodsDetail
    
    if (goodsDetail.hasSpecs) {
      // 如果有规格，设置操作类型为加入购物车并显示规格选择弹框
      this.setData({
        operationType: 'addToCart'
      })
      this.showSpecModal()
    } else {
      // 如果没有规格，直接添加到购物车
      this.addToCartDirectly()
    }
  },

  /**
   * 直接添加到购物车（无规格商品）
   */
  addToCartDirectly: function () {
    const goodsDetail = this.data.goodsDetail
    //console.log("goodsDetail：",goodsDetail);

     if(goodsDetail.gsStock<=0){
      wx.showToast({
        title: '库存不足',
        icon: 'none'
      })
      return
    }
    
    // 获取购物车数据
    let cartItems = wx.getStorageSync('cartItems') || []
    
    // 处理没有规格的商品
    const quantity = this.data.quantity
    
    // 构建购物车商品信息
    const cartItem = {
      id: goodsDetail.id,
      name: goodsDetail.name,
      price: goodsDetail.price,
      image: goodsDetail.gsImageFile,
      quantity: quantity,
      spec: ''
    }

    // 检查商品是否已在购物车中
    const existingItemIndex = cartItems.findIndex(item => 
      item.id === cartItem.id && item.spec === cartItem.spec
    )
    
    if (existingItemIndex > -1) {
      // 如果商品已存在，数量相加
      cartItems[existingItemIndex].quantity += quantity
    } else {
      // 如果商品不存在，添加到购物车
      cartItems.push(cartItem)
    }
    
    // 保存到本地存储
    wx.setStorageSync('cartItems', cartItems)
    
    // 显示添加成功提示
    wx.showToast({
      title: '已添加到购物车',
      icon: 'success',
      duration: 1500
    })
  },

  /**
   * 立即购买
   */
  /**
   * 处理规格选择器组件返回的结果
   */
  onSpecSelect: function (e) {
    const { sku, quantity } = e.detail
    const goodsDetail = this.data.goodsDetail
    const operationType = this.data.operationType

    // console.log("sku:",sku)

    if (sku.gdStock <= 0) {
      wx.showToast({
        title: '库存不足',
        icon: 'none'
      })
      return
    }

    if (operationType === 'buyNow') {

      // 立即购买逻辑
      // 设置选中的规格
      this.setData({
        selectedSku: sku,
        quantity: quantity
      })
      
      // 确认购买并跳转到订单确认页面
      this.confirmPurchase()
    } else {
      // 加入购物车逻辑
      // 查找选中规格的索引
      const selectedSkuIndex = goodsDetail.skus.findIndex(item => item.gdId === sku.gdId)
      // console.log("selectedSkuIndex"+selectedSkuIndex)
      // 构建购物车商品信息（包含完整商品信息和选中规格标识）
      const cartItem = {
        id: goodsDetail.id,
        name: goodsDetail.name,
        price: sku.gdPrice,
        image: goodsDetail.gsImageFile,
        quantity: quantity,
        spec: sku.gdId,
        specValues: sku.gdName,
        selectedSkuIndex: selectedSkuIndex, // 添加选中规格的索引标识
        goodsDetail: { // 存储完整商品信息（包含所有规格）
          ...goodsDetail,
          // 只保留必要的商品信息，避免存储过大
          id: goodsDetail.id,
          name: goodsDetail.name,
          price: goodsDetail.price,
          images: goodsDetail.images,
          hasSpecs: goodsDetail.hasSpecs,
          skus: goodsDetail.skus
        }
      }
      // console.log("detailcartItem:",cartItem);
      // 添加到购物车
      this.addToCartFromComponent(cartItem)
    }
  },

  /**
   * 从组件添加到购物车
   */
  addToCartFromComponent: function (cartItem) {
    // 获取购物车数据
    let cartItems = wx.getStorageSync('cartItems') || []
    
    // 检查商品是否已在购物车中
    // console.log(cartItems)
    const existingItemIndex = cartItems.findIndex(item => 
      item.id === cartItem.id && item.spec === cartItem.spec 
    )
    
    if (existingItemIndex > -1) {
      // 如果商品已存在，数量相加
      cartItems[existingItemIndex].quantity += cartItem.quantity
    } else {
      // 如果商品不存在，添加到购物车

      if(cartItem.gdPrice<=0||cartItem.price<=0){
        wx.showToast({
          title: '不能购买该商品',
          icon: 'none'
        })
        return
      }

      cartItems.push(cartItem)
    }
    // console.log("cartItems:", cartItems)
    // 保存到本地存储
    wx.setStorageSync('cartItems', cartItems)
    
    // 显示添加成功提示
    wx.showToast({
      title: '已添加到购物车',
      icon: 'success',
      duration: 1500
    })
  },

  /**
   * 隐藏规格选择弹框
   */
  hideSpecModal: function () {
    this.setData({
      showSpecModal: false
    })
  },

  /**
   * 显示规格选择弹框
   */
  showSpecModal: function () {
    this.setData({
      showSpecModal: true
    })
  },

  /**
   * 立即购买
   */
  buyNow: function () {
    const goodsDetail = this.data.goodsDetail
    
    if (goodsDetail.hasSpecs) {
      // 如果有规格，设置操作类型为立即购买并显示规格选择弹框
      this.setData({
        operationType: 'buyNow'
      })
      this.showSpecModal()
    } else {

      if(goodsDetail.gsStock<=0){
        wx.showToast({
          title: '库存不足',
          icon: 'none'
        })
        return
      }

      // 如果没有规格，直接进入确认订单页面
      this.confirmPurchase()
    }
  },

  /**
   * 确认购买
   */
  confirmPurchase: function () {
    const goodsDetail = this.data.goodsDetail
    const quantity = this.data.quantity
    const selectedSku = this.data.selectedSku
    //console.log("selectedSku:",selectedSku);
    // 构建购买信息
    const purchaseInfo = {
      id: goodsDetail.id,
      name: goodsDetail.name,
      price: selectedSku ? selectedSku.gdPrice : goodsDetail.price,
      image: goodsDetail.gsImageFile,
      quantity: quantity,
      spec: selectedSku && selectedSku.gdId ? selectedSku.gdId : ''
    }
    if(goodsDetail.price<=0){
      wx.showToast({
        title: '不能购买该商品',
        icon: 'none'
      })
      return
    }
    if(selectedSku){
      if(selectedSku.selectedSku<=0){
        wx.showToast({
          title: '不能购买该商品',
          icon: 'none'
        })
        return
      }
    }
    
    // 使用缓存传递参数到订单确认页面
    wx.setStorageSync('confirmOrderPurchaseInfo', purchaseInfo);
    wx.navigateTo({
      url: '/pages/order/order-confirm/order-confirm'
    })
  },

  /**
   * Tab切换
   */
  switchTab: function (e) {
    const tab = parseInt(e.currentTarget.dataset.tab)
    this.setData({
      currentTab: tab
    })
  },

  /**
   * 跳转到购物车
   */
  goToCart: function () {
    wx.switchTab({
      url: '/pages/cart/cart'
    })
  },

  /**
   * 图片点击放大预览
   */
  onImageTap: function (e) {
    const index = e.currentTarget.dataset.index
    const images = this.data.goodsDetail.images
    wx.previewImage({
      current: images[index], // 当前显示图片的链接
      urls: images // 需要预览的图片链接列表
    })
  }
})
