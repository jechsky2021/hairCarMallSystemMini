// pages/cart/cart.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    cartList: [],
    totalPrice: 0,
    selectAll: false,
    showSpecModal: false,
    currentGoodsDetail: {},
    currentItemId: '',
    currentItemSpec: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadCartData()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.loadCartData(),
    // 延迟一下再更新徽章，确保tabbar已经初始化完成
    setTimeout(() => {
      // console.log("sss");
      this.updateCartTabbarBadge()
    }, 100)
  },

  /**
   * 从缓存加载购物车数据
   */
  loadCartData() {
    let cartItems = wx.getStorageSync('cartItems') || []
    //console.log("cartItems:", cartItems)
    
    // 为每个商品添加selected属性（保留原有选中状态）和解析规格名称
    cartItems = cartItems.map(item => {
      // 解析规格名称
      let specName = ''
      if (item.spec) {
        try {
          const specValues = JSON.parse(item.spec)
          // if (Array.isArray(specValues)) {
          //   specName = specValues.join(', ')
          // } else {
            specName = item.spec
          //}
        } catch (e) {
          specName = item.spec
        }
      }
      
      return {
        ...item,
        selected: item.selected !== undefined ? item.selected : false,
        specName: specName
      }
    })
    
    // 检查是否全选
    const selectAll = cartItems.every(item => item.selected)
    
    this.setData({
      cartList: cartItems,
      selectAll: selectAll
    })
    this.calculateTotalPrice()
    this.updateCartTabbarBadge()
  },

  /**
   * 计算总价格
   */
  calculateTotalPrice() {
    const cartList = this.data.cartList
    let totalPrice = 0
    
    cartList.forEach(item => {
      // 只计算选中商品的总价
      if (item.selected) {
        // 当数量为空时，默认按0处理
        const count = item.quantity === '' ? 0 : item.quantity
        totalPrice += item.price * count
      }
    })
    
    this.setData({
      totalPrice: totalPrice.toFixed(2)
    })
  },
  
  /**
   * 删除单个商品
   */
  deleteItem(e) {
    const id = e.currentTarget.dataset.id
    const spec = e.currentTarget.dataset.spec
    
    wx.showModal({
      title: '提示',
      content: '确定要删除该商品吗？',
      success: (res) => {
        if (res.confirm) {
          let cartList = this.data.cartList
          const index = cartList.findIndex(item => item.id === id && item.spec === spec)
          
          if (index !== -1) {
            cartList.splice(index, 1)
            this.setData({
              cartList: cartList
            })
            this.calculateTotalPrice()
            this.updateCartTabbarBadge()
            // 更新缓存
            wx.setStorageSync('cartItems', cartList)
          }
        }
      }
    })
  },
  
  /**
   * 切换单个商品选择状态
   */
  toggleSelect(e) {
    const index = e.currentTarget.dataset.index
    let cartList = this.data.cartList

    // console.log("cartListdd：",cartList);
    
    // 检查索引是否有效，防止出现undefined
    if (cartList[index] !== undefined) {
      cartList[index].selected = !cartList[index].selected
      
      // 检查是否全选
      const selectAll = cartList.every(item => item.selected)
      
      this.setData({
        cartList: cartList,
        selectAll: selectAll
      })
      this.calculateTotalPrice()
      this.updateCartTabbarBadge()
      
      // 将更新后的购物车数据保存回缓存
      wx.setStorageSync('cartItems', cartList)
    } else {
      console.error('切换商品选择状态时索引无效:', index)
    }
  },
  
  /**
   * 全选/取消全选
   */
  toggleSelectAll() {
    let selectAll = !this.data.selectAll
    let cartList = this.data.cartList
    
    cartList = cartList.map(item => ({
      ...item,
      selected: selectAll
    }))
    
    this.setData({
      cartList: cartList,
      selectAll: selectAll
    })
    this.calculateTotalPrice()
    this.updateCartTabbarBadge()
    // 将更新后的购物车数据保存回缓存
    wx.setStorageSync('cartItems', cartList)
  },

   /**
   * 计算购物车中选中商品的数量
   */
  calculateSelectedCount() {
    const cartList = this.data.cartList
    let selectedCount = 0
    // console.log("cartList：",cartList);
    
    cartList.forEach(item => {
      // 只计算选中商品的数量
      // 当商品对象存在且选中时才计算
      if (item && item.selected) {
        const count = isNaN(Number(item.quantity)) ? 0 : Number(item.quantity)
        // console.log("count:",count);
        selectedCount += count
      }
    })
    
    return selectedCount
  },
  
  /**
   * 更新购物车tabbar上的选中数量
   */
  updateCartTabbarBadge() {
    const selectedCount = this.calculateSelectedCount()
    // console.log("selectedCount:",selectedCount);

    // 获取自定义tabbar实例
    const tabbar = this.getTabBar()
    if (tabbar) {
      // 更新购物车徽章数量
      const list = [...tabbar.data.list]
      // console.log("list：",list);
      list[2].badge = selectedCount > 0 ? selectedCount.toString() : ''
      tabbar.setData({ list })
    }
  },
  
  /**
   * 删除选中商品
   */
  deleteSelected() {
    // 检查是否有选中商品
    const hasSelected = this.data.cartList.some(item => item.selected)
    
    if (!hasSelected) {
      wx.showToast({
        title: '请先选择要删除的商品',
        icon: 'none'
      })
      return
    }
    
    wx.showModal({
      title: '提示',
      content: '确定要删除选中的商品吗？',
      success: (res) => {
        if (res.confirm) {
          let cartList = this.data.cartList
          // 过滤掉选中的商品
          cartList = cartList.filter(item => !item.selected)
          
          this.setData({
            cartList: cartList,
            selectAll: false
          })
          this.calculateTotalPrice()
          this.updateCartTabbarBadge()
          // 更新缓存
          wx.setStorageSync('cartItems', cartList)
        }
      }
    })
  },

  /**
   * 处理数量变化事件（来自数量选择器组件）
   */
  onQuantityChange(e) {
    const id = e.currentTarget.dataset.id
    const spec = e.currentTarget.dataset.spec
    const value = e.detail.value
    
    const cartList = this.data.cartList
    const index = cartList.findIndex(item => item.id === id && item.spec === spec)
    
    if (index !== -1) {
      cartList[index].quantity = value
      this.setData({
        cartList: cartList
      })
      this.calculateTotalPrice()
      this.updateCartTabbarBadge()
      // 将更新后的购物车数据保存回缓存
      wx.setStorageSync('cartItems', cartList)
    }
  },

  /**
   * 显示规格选择器
   */
  showSpecSelector(e) {
    const id = e.currentTarget.dataset.id
    const spec = e.currentTarget.dataset.spec
    
    // 从购物车数据中获取当前商品的完整信息
    const cartList = this.data.cartList
    const currentItem = cartList.find(item => item.id == id && item.spec == spec)
    
    if (currentItem && currentItem.goodsDetail) {
      // 先隐藏规格选择器，再显示，确保组件重新初始化
      this.setData({
        showSpecModal: false
      })
      
      // 延迟一下再显示，确保组件已经隐藏
      setTimeout(() => {
        // 使用购物车中存储的完整商品信息
        this.setData({
          showSpecModal: true,
          currentGoodsDetail: currentItem.goodsDetail,
          currentItemId: id,
          currentItemSpec: spec,
          // 传递选中的规格索引，以便规格选择器组件可以反选
          selectedSkuIndex: currentItem.selectedSkuIndex || 0,
          // 传递当前商品的数量
          selectedQuantity: currentItem.quantity || 1
        })
      }, 50)
    }

  },

  /**
   * 隐藏规格选择器
   */
  hideSpecModal() {
    this.setData({
      showSpecModal: false,
      currentGoodsDetail: {},
      currentItemId: '',
      currentItemSpec: ''
    })
  },

  /**
   * 处理购物车中的规格选择
   */
  onCartSpecSelect(e) {
    const { sku, quantity } = e.detail
    const { currentGoodsDetail, currentItemId, currentItemSpec } = this.data
    // console.log("currentItemSpec")
    // console.log(currentItemSpec)
    // 获取当前购物车数据
    let cartList = this.data.cartList
    
    // 找到要更新的商品索引
    const oldItemIndex = cartList.findIndex(item => 
      item.id == currentItemId && item.spec == currentItemSpec
    )
    
    if (oldItemIndex > -1) {
      // cartList.price
      // 删除旧规格的商品
      cartList.splice(oldItemIndex, 1)
    }
    
    // 查找选中规格的索引
    const selectedSkuIndex = currentGoodsDetail.skus.findIndex(item => JSON.stringify(item.gdId) === JSON.stringify(sku.gdId))

    // 构建新规格的商品信息（包含完整商品信息和选中规格标识）
    const newCartItem = {
      id: currentGoodsDetail.id,
      name: currentGoodsDetail.name,
      price: sku.gdPrice,
      image: currentGoodsDetail.gsImageFile,
      quantity: quantity,
      spec: sku.gdId,
      specValues: sku.gdName,
      specName: sku.gdName,
      selected: false,
      selectedSkuIndex: selectedSkuIndex, // 添加选中规格的索引标识
      goodsDetail: { // 存储完整商品信息（包含所有规格）
        ...currentGoodsDetail,
        // 只保留必要的商品信息，避免存储过大
        id: currentGoodsDetail.id,
        name: currentGoodsDetail.name,
        price: currentGoodsDetail.price,
        images: currentGoodsDetail.images,
        hasSpecs: currentGoodsDetail.hasSpecs,
        skus: currentGoodsDetail.skus
      }
    }

    // 检查购物车中是否已有相同ID和相同规格的商品
    const existingItemIndex = cartList.findIndex(item => 
      item.id === newCartItem.id && item.spec === newCartItem.spec
    )
    
    if (existingItemIndex > -1) {
      // 如果商品已存在，数量相加
      cartList[existingItemIndex].quantity += newCartItem.quantity
    } else {
      // 如果商品不存在，添加到购物车
      cartList.push(newCartItem)
    }
    
    // 更新购物车数据
    this.setData({
      cartList: cartList
    })
    
    // 计算总价
    this.calculateTotalPrice()
    
    
    // 保存到本地存储
    wx.setStorageSync('cartItems', cartList)
    this.updateCartTabbarBadge()
    
    // 显示更新成功提示
    wx.showToast({
      title: '规格已更新',
      icon: 'success',
      duration: 1500
    })
    
    // 隐藏规格选择器
    this.hideSpecModal()
  },

  /**
   * 去首页购物
   */
  goToIndex() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },
  
  /**
   * 提交订单
   */
  submitOrder() {
    // 检查是否有选中的商品
    const selectedItems = this.data.cartList.filter(item => item.selected)
    //console.log("selectedItems：",selectedItems);

    if (selectedItems.length === 0) {
      wx.showToast({
        title: '请先选择要购买的商品',
        icon: 'none'
      })
      return
    }

    if(selectedItems.some(item => item.gdPrice<=0||item.price<=0)){
      wx.showToast({
        title: '含有不能购买的商品',
        icon: 'none'
      })
      return
    }
    
    // 使用缓存传递参数到订单确认页面
    wx.setStorageSync('confirmOrderCartItems', selectedItems);
    wx.navigateTo({
      url: '/pages/order/order-confirm/order-confirm'
    })
    this.updateCartTabbarBadge()
  }
})