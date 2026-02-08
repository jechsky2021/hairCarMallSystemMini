// 搜索页面
Page({
  data: {
    searchValue: '',
    hotSearchList: ['洗发水', '护发素', '染发剂', '烫发水', '发膜', '造型品', '剪刀', '吹风机']
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 可以从其他页面传递搜索值过来
    if (options.searchValue) {
      this.setData({
        searchValue: options.searchValue
      });
    }
  },

  /**
   * 搜索输入事件 - 实时更新搜索值
   */
  onSearchInput(e) {
    this.setData({
      searchValue: e.detail.value
    });
  },

  /**
   * 搜索确认事件 - 点击搜索按钮或按下回车键时触发
   */
  onSearchConfirm() {
    const searchValue = this.data.searchValue.trim();
    if (searchValue) {
      wx.navigateTo({
        url: `/pages/goods/list/index?searchValue=${encodeURIComponent(searchValue)}`
      });
    }
  },

  /**
   * 取消按钮点击事件 - 返回上一页
   */
  onCancel() {
    wx.navigateBack();
  },

  /**
   * 热门搜索项点击事件 - 直接搜索该关键词
   */
  onHotSearchTap(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({
      searchValue: keyword
    });
    this.onSearchConfirm();
  }
});