// components/home-goods/home-goods.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    goodsList: {
      type: Array,
      value: []
    },
    loading: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {

  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 商品项点击事件
     */
    onGoodsItemTap(e) {
      const { item } = e.currentTarget.dataset;
      // console.log(item);

      // 防御性检查，确保item和gsId存在
      if (!item || !item.gsId) {
        console.error('商品信息不完整，无法跳转到详情页');
        return;
      }

      // 直接执行跳转
      wx.navigateTo({
        url: `/pages/goods/detail/detail?gsId=${item.gsId}`
      });
    },

    /**
     * 添加到购物车事件
     */
    addToCart(e) { 
        // console.log("购物车")
        const { item } = e.currentTarget.dataset;
        // console.log(item)
        if (item.goodsDetailCount) {
            wx.navigateTo({
                url: `/pages/goods/detail/detail?gsId=${item.gsId}&type=cart`,
                // 监听新页面的生命周期，精准控制渲染
            });
        } else {

          if (item.gsStock <= 0) {
            wx.showToast({
              title: '库存不足',
              icon: 'none'
            })
            return
          }

            // 获取购物车数据
            let cartItems = wx.getStorageSync('cartItems') || []
            const goodsDetail = item
            // 处理没有规格的商品
            const quantity = 1

            // 构建购物车商品信息
            const cartItem = {
                id: goodsDetail.gsId,
                name: goodsDetail.gsName,
                price: goodsDetail.gsPrice,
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
        }

    }
  }
})