"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      listHeight: 0,
      currentTab: "goods",
      isEditMode: false,
      tabs: [
        { name: "商品", value: "goods" },
        { name: "匠人", value: "artisan" },
        { name: "课程", value: "course" }
      ],
      favoritesList: {
        goods: [],
        artisan: [],
        course: []
      },
      userId: null,
      loading: false,
      page: 1,
      pageSize: 20,
      hasMore: true
    };
  },
  computed: {
    filteredList() {
      return this.favoritesList[this.currentTab] || [];
    },
    selectedCount() {
      return this.filteredList.filter((item) => item.selected).length;
    },
    isAllSelected() {
      return this.filteredList.length > 0 && this.filteredList.every((item) => item.selected);
    }
  },
  onLoad() {
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
    this.getListHeight();
    this.loadFavorites();
    this.updateFavoriteCount();
  },
  onPullDownRefresh() {
    this.loadFavorites();
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
    }, 1e3);
  },
  methods: {
    // 更新收藏数量
    updateFavoriteCount() {
      var _a, _b, _c;
      let totalCount = 0;
      if (this.favoritesList) {
        totalCount = (((_a = this.favoritesList.goods) == null ? void 0 : _a.length) || 0) + (((_b = this.favoritesList.artisan) == null ? void 0 : _b.length) || 0) + (((_c = this.favoritesList.course) == null ? void 0 : _c.length) || 0);
      }
      common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:202", "计算收藏总数:", totalCount);
      common_vendor.index.$emit("updateFavoriteCount", { count: totalCount });
      const stats = common_vendor.index.getStorageSync("userStats") || {};
      stats.favorites = totalCount;
      common_vendor.index.setStorageSync("userStats", stats);
      this.$forceUpdate();
    },
    getListHeight() {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      this.listHeight = systemInfo.windowHeight - 44 - (systemInfo.statusBarHeight || 0) - 80;
    },
    goBack() {
      common_vendor.index.navigateBack();
    },
    toggleEditMode() {
      this.isEditMode = !this.isEditMode;
      if (!this.isEditMode) {
        this.clearSelection();
      }
    },
    clearSelection() {
      Object.keys(this.favoritesList).forEach((key) => {
        this.favoritesList[key].forEach((item) => {
          item.selected = false;
        });
      });
    },
    toggleSelect(item) {
      item.selected = !item.selected;
    },
    selectAll() {
      const newStatus = !this.isAllSelected;
      this.filteredList.forEach((item) => {
        item.selected = newStatus;
      });
    },
    switchTab(tab) {
      this.currentTab = tab;
      this.isEditMode = false;
      this.page = 1;
      this.hasMore = true;
      this.loadFavorites();
    },
    // 加载收藏列表
    loadFavorites() {
      this.loading = true;
      common_vendor.index.showLoading({ title: "加载中..." });
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/favorite/list",
        method: "GET",
        data: { userId },
        header: {
          "Authorization": common_vendor.index.getStorageSync("token") || ""
        },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          if (res.data && res.data.code === 200 && res.data.data) {
            this.favoritesList = {
              goods: this.formatFavorites(res.data.data.goods || [], "goods"),
              artisan: this.formatFavorites(res.data.data.artisan || [], "artisan"),
              course: this.formatFavorites(res.data.data.course || [], "course")
            };
            this.updateFavoriteCount();
          } else {
            this.loadLocalFavorites();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:297", "请求后端失败，使用本地数据", err);
          this.loadLocalFavorites();
          common_vendor.index.showToast({ title: "使用本地数据", icon: "none" });
        }
      });
    },
    // 添加收藏（从商品详情页调用时）
    addFavorite(item) {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/favorite/add",
        method: "POST",
        data: {
          userId,
          goodsId: item.id,
          goodsName: item.name,
          artist: item.artist,
          price: item.price,
          image: item.image
        },
        success: (res) => {
          if (res.data && res.data.code === 200) {
            const newItem = {
              id: item.id,
              type: "goods",
              goodsId: item.id,
              name: item.name,
              artist: item.artist,
              price: item.price,
              image: item.image,
              selected: false
            };
            this.favoritesList.goods.unshift(newItem);
            this.updateFavoriteCount();
            common_vendor.index.showToast({ title: "收藏成功", icon: "success" });
          }
        },
        fail: () => {
          const newItem = {
            id: item.id,
            type: "goods",
            goodsId: item.id,
            name: item.name,
            artist: item.artist,
            price: item.price,
            image: item.image,
            selected: false
          };
          this.favoritesList.goods.unshift(newItem);
          this.updateFavoriteCount();
          common_vendor.index.showToast({ title: "收藏成功", icon: "success" });
        }
      });
    },
    formatFavorites(list, type) {
      if (type === "goods") {
        return list.map((item) => ({
          id: item.goodsId || item.id,
          // 修改：优先使用 goodsId 作为商品ID
          favoriteId: item.id,
          // 新增：收藏记录ID
          type: "goods",
          goodsId: item.goodsId || item.id,
          // 确保 goodsId 存在
          name: item.goodsName,
          artist: item.artist || "非遗匠人",
          price: item.price || "0",
          image: item.image || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png",
          selected: false
        }));
      } else if (type === "artisan") {
        return list.map((item) => ({
          id: item.artisanId || item.id,
          favoriteId: item.id,
          type: "artisan",
          artisanId: item.artisanId,
          name: item.artisanName,
          skill: item.skill,
          avatar: item.avatar,
          workCount: item.workCount || 0,
          fansCount: item.fansCount || 0,
          selected: false
        }));
      } else {
        return list.map((item) => ({
          id: item.courseId || item.id,
          favoriteId: item.id,
          type: "course",
          courseId: item.courseId,
          name: item.courseName,
          artist: item.artist,
          image: item.image,
          progress: item.progress || 0,
          selected: false
        }));
      }
    },
    onImageError(item) {
      common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:397", "图片加载失败:", item.image);
      item.image = "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png";
      this.$forceUpdate();
    },
    // 本地备用数据
    loadLocalFavorites() {
      var _a, _b, _c;
      const savedFavorites = common_vendor.index.getStorageSync("favoritesList");
      common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:408", "读取本地收藏数据:", savedFavorites);
      if (savedFavorites && savedFavorites.goods) {
        this.favoritesList = savedFavorites;
        common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:413", "使用本地收藏数据，商品数量:", this.favoritesList.goods.length);
      } else {
        this.favoritesList = { goods: [], artisan: [], course: [] };
        common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:417", "初始化空收藏列表");
      }
      let totalCount = (((_a = this.favoritesList.goods) == null ? void 0 : _a.length) || 0) + (((_b = this.favoritesList.artisan) == null ? void 0 : _b.length) || 0) + (((_c = this.favoritesList.course) == null ? void 0 : _c.length) || 0);
      common_vendor.index.$emit("updateFavoriteCount", { count: totalCount });
    },
    getDefaultGoodsData(name) {
      const goodsMap = {
        "松鹤延年": { image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png", price: "299", artist: "李慧珍" },
        "瑶族盘王印": { image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png", price: "399", artist: "盘秀英" },
        "双凤朝阳花灯": { image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png", price: "159", artist: "陈光明" }
      };
      return goodsMap[name] || { image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png", price: "199", artist: "非遗匠人" };
    },
    loadMore() {
      if (this.hasMore && !this.loading) {
        this.page++;
        this.loadFavorites();
      }
    },
    // 取消收藏
    removeFavorite(item) {
      common_vendor.index.showModal({
        title: "提示",
        content: `确定要取消收藏「${item.name}」吗？`,
        confirmColor: "#d4af37",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "取消中..." });
            const userId = common_vendor.index.getStorageSync("userId") || 1;
            const goodsId = item.goodsId || item.id;
            common_vendor.index.request({
              url: config.API_BASE_URL + "/favorite/delete",
              method: "POST",
              data: {
                userId,
                goodsId,
                favoriteId: item.favoriteId
              },
              header: {
                "Authorization": common_vendor.index.getStorageSync("token") || ""
              },
              success: (res2) => {
                common_vendor.index.hideLoading();
                this.removeLocalFavorite(item);
                common_vendor.index.showToast({ title: "已取消收藏", icon: "success" });
              },
              fail: () => {
                common_vendor.index.hideLoading();
                this.removeLocalFavorite(item);
                common_vendor.index.showToast({ title: "已取消收藏", icon: "success" });
              }
            });
          }
        }
      });
    },
    // 仅从本地删除
    removeLocalFavorite(item) {
      const goodsId = item.goodsId || item.id;
      const index = this.favoritesList[this.currentTab].findIndex(
        (f) => f.goodsId == goodsId || f.id == goodsId
      );
      if (index !== -1) {
        this.favoritesList[this.currentTab].splice(index, 1);
      }
      common_vendor.index.setStorageSync("favoritesList", this.favoritesList);
      this.updateFavoriteCount();
      common_vendor.index.$emit("refreshUserStats");
      common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:503", "取消收藏后，当前收藏列表长度:", this.favoritesList.goods.length);
    },
    // 添加购物车
    addToCart(item) {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/cart/add",
        method: "POST",
        data: {
          userId,
          goodsId: item.id,
          quantity: 1
        },
        success: (res) => {
          if (res.data && res.data.code === 200) {
            common_vendor.index.showToast({ title: `已添加至购物车`, icon: "success" });
          } else {
            common_vendor.index.showToast({ title: `已添加至购物车`, icon: "success" });
          }
        },
        fail: () => {
          common_vendor.index.showToast({ title: `已添加至购物车`, icon: "success" });
        }
      });
    },
    removeFromList(item) {
      const index = this.favoritesList[this.currentTab].findIndex((i) => i.id === item.id);
      if (index !== -1) {
        this.favoritesList[this.currentTab].splice(index, 1);
        common_vendor.index.setStorageSync("favorites", this.favoritesList);
      }
    },
    // 批量删除
    batchDelete() {
      const selectedItems = this.filteredList.filter((item) => item.selected);
      if (selectedItems.length === 0)
        return;
      common_vendor.index.showModal({
        title: "提示",
        content: `确定要删除这${selectedItems.length}个收藏吗？`,
        success: (res) => {
          if (res.confirm) {
            const ids = selectedItems.map((item) => item.id);
            common_vendor.index.request({
              url: config.API_BASE_URL + "/favorite/batchRemove",
              method: "POST",
              data: { ids },
              success: () => {
                this.batchRemoveFromList(selectedItems);
                this.updateFavoriteCount();
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
              },
              fail: () => {
                this.batchRemoveFromList(selectedItems);
                this.updateFavoriteCount();
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
              }
            });
          }
        }
      });
    },
    batchRemoveFromList(selectedItems) {
      const ids = selectedItems.map((item) => item.id);
      this.favoritesList[this.currentTab] = this.favoritesList[this.currentTab].filter(
        (item) => !ids.includes(item.id)
      );
      common_vendor.index.setStorageSync("favorites", this.favoritesList);
      this.isEditMode = false;
    },
    // 跳转页面
    goDetail(item) {
      common_vendor.index.__f__("log", "at pages/mine/interact/favorites.vue:582", "跳转商品详情:", item);
      const goodsId = item.goodsId || item.id;
      const goodsName = item.name;
      common_vendor.index.navigateTo({
        url: `/pages/detail/detail?id=${goodsId}&name=${encodeURIComponent(goodsName)}`
      });
    },
    goArtisanDetail(item) {
      common_vendor.index.navigateTo({ url: `/pages/artisan/detail/detail?id=${item.artisanId}` });
    },
    goCourseDetail(item) {
      common_vendor.index.navigateTo({ url: `/pages/mine/trade/courseDetail?id=${item.courseId}` });
    },
    goShopping() {
      common_vendor.index.switchTab({ url: "/pages/mall/mall" });
    }
  }
};
if (!Array) {
  const _component_uni_nav_bar = common_vendor.resolveComponent("uni-nav-bar");
  _component_uni_nav_bar();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.favoritesList.length > 0
  }, $data.favoritesList.length > 0 ? {
    b: common_vendor.t($data.isEditMode ? "完成" : "编辑"),
    c: common_vendor.o((...args) => $options.toggleEditMode && $options.toggleEditMode(...args))
  } : {}, {
    d: common_vendor.o($options.goBack),
    e: common_vendor.p({
      ["left-icon"]: "back",
      title: "我的收藏",
      fixed: "true",
      ["status-bar"]: "true"
    }),
    f: common_vendor.f($data.tabs, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name),
        b: $data.currentTab === item.value
      }, $data.currentTab === item.value ? {} : {}, {
        c: $data.currentTab === item.value ? 1 : "",
        d: item.value,
        e: common_vendor.o(($event) => $options.switchTab(item.value), item.value)
      });
    }),
    g: $options.filteredList.length > 0
  }, $options.filteredList.length > 0 ? common_vendor.e({
    h: $data.isEditMode
  }, $data.isEditMode ? common_vendor.e({
    i: $options.isAllSelected
  }, $options.isAllSelected ? {} : {}, {
    j: $options.isAllSelected ? 1 : "",
    k: common_vendor.o((...args) => $options.selectAll && $options.selectAll(...args)),
    l: common_vendor.o((...args) => $options.batchDelete && $options.batchDelete(...args))
  }) : {}, {
    m: $data.currentTab === "goods"
  }, $data.currentTab === "goods" ? {
    n: common_vendor.f($options.filteredList, (item, k0, i0) => {
      return common_vendor.e($data.isEditMode ? common_vendor.e({
        a: item.selected
      }, item.selected ? {} : {}, {
        b: item.selected ? 1 : "",
        c: common_vendor.o(($event) => $options.toggleSelect(item), item.id)
      }) : {}, {
        d: item.image,
        e: common_vendor.o(($event) => $options.onImageError(item), item.id),
        f: common_vendor.t(item.name),
        g: common_vendor.t(item.artist),
        h: common_vendor.t(item.price)
      }, !$data.isEditMode ? {
        i: common_vendor.o(($event) => $options.removeFavorite(item), item.id)
      } : {}, {
        j: item.id,
        k: common_vendor.o(($event) => !$data.isEditMode && $options.goDetail(item), item.id)
      });
    }),
    o: $data.isEditMode,
    p: !$data.isEditMode
  } : {}, {
    q: $data.currentTab === "artisan"
  }, $data.currentTab === "artisan" ? {
    r: common_vendor.f($options.filteredList, (item, k0, i0) => {
      return common_vendor.e($data.isEditMode ? common_vendor.e({
        a: item.selected
      }, item.selected ? {} : {}, {
        b: item.selected ? 1 : "",
        c: common_vendor.o(($event) => $options.toggleSelect(item), item.id)
      }) : {}, {
        d: item.avatar
      }, item.avatar ? {
        e: item.avatar
      } : {
        f: common_vendor.t(item.name.charAt(0))
      }, {
        g: common_vendor.t(item.name),
        h: common_vendor.t(item.skill),
        i: common_vendor.t(item.workCount),
        j: common_vendor.t(item.fansCount)
      }, !$data.isEditMode ? {
        k: common_vendor.o(($event) => $options.removeFavorite(item), item.id)
      } : {}, {
        l: item.id,
        m: common_vendor.o(($event) => !$data.isEditMode && $options.goArtisanDetail(item), item.id)
      });
    }),
    s: $data.isEditMode,
    t: !$data.isEditMode
  } : {}, {
    v: $data.currentTab === "course"
  }, $data.currentTab === "course" ? {
    w: common_vendor.f($options.filteredList, (item, k0, i0) => {
      return common_vendor.e($data.isEditMode ? common_vendor.e({
        a: item.selected
      }, item.selected ? {} : {}, {
        b: item.selected ? 1 : "",
        c: common_vendor.o(($event) => $options.toggleSelect(item), item.id)
      }) : {}, {
        d: item.image,
        e: common_vendor.t(item.name),
        f: common_vendor.t(item.artist),
        g: item.progress + "%",
        h: common_vendor.t(item.progress)
      }, !$data.isEditMode ? {
        i: common_vendor.o(($event) => $options.removeFavorite(item), item.id)
      } : {}, {
        j: item.id,
        k: common_vendor.o(($event) => !$data.isEditMode && $options.goCourseDetail(item), item.id)
      });
    }),
    x: $data.isEditMode,
    y: !$data.isEditMode
  } : {}, {
    z: $data.hasMore && !$data.loading
  }, $data.hasMore && !$data.loading ? {} : {}, {
    A: !$data.hasMore && $options.filteredList.length > 0
  }, !$data.hasMore && $options.filteredList.length > 0 ? {} : {}, {
    B: $data.listHeight + "px",
    C: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args))
  }) : {
    D: common_vendor.o((...args) => $options.goShopping && $options.goShopping(...args))
  }, {
    E: $data.isEditMode && $options.selectedCount > 0
  }, $data.isEditMode && $options.selectedCount > 0 ? {
    F: common_vendor.t($options.selectedCount),
    G: common_vendor.o((...args) => $options.batchDelete && $options.batchDelete(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-7a059149"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/interact/favorites.js.map
