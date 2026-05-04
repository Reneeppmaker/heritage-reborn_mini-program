"use strict";
const common_vendor = require("../../common/vendor.js");
const config = require("../../config.js");
const _sfc_main = {
  data() {
    return {
      userId: null,
      userInfo: {
        nickname: "非遗爱好者",
        phone: "138****8000",
        registerTime: "",
        avatarText: "遗",
        avatarUrl: "",
        level: "Lv.3 · 非遗传承人"
      },
      stats: {
        favorites: 0,
        followArtisans: 0,
        orders: 0,
        learningDays: 36
      },
      pendingOrders: 0,
      learningProgress: 0,
      blessingCount: 0
    };
  },
  onLoad() {
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
    this.addEventListeners();
  },
  onShow() {
    common_vendor.index.__f__("log", "at pages/mine/mine.vue:213", "个人中心页面显示，刷新数据");
    this.refreshAllStats();
    this.loadUserInfo();
    setTimeout(() => {
      this.refreshAllStats();
    }, 500);
  },
  onUnload() {
    this.removeEventListeners();
  },
  methods: {
    formatTime(time) {
      if (!time)
        return "--";
      try {
        const date = new Date(time);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      } catch (e) {
        return time;
      }
    },
    // 核心方法：强制从本地存储刷新所有统计数据
    refreshAllStats() {
      var _a, _b, _c;
      common_vendor.index.__f__("log", "at pages/mine/mine.vue:240", "========== 开始刷新统计数据 ==========");
      let favoritesCount = 0;
      const favoritesList = common_vendor.index.getStorageSync("favoritesList");
      if (favoritesList && typeof favoritesList === "object") {
        favoritesCount = (((_a = favoritesList.goods) == null ? void 0 : _a.length) || 0) + (((_b = favoritesList.artisan) == null ? void 0 : _b.length) || 0) + (((_c = favoritesList.course) == null ? void 0 : _c.length) || 0);
      } else {
        const oldFavorites = common_vendor.index.getStorageSync("favorites") || [];
        favoritesCount = oldFavorites.length;
      }
      this.stats.favorites = favoritesCount;
      common_vendor.index.__f__("log", "at pages/mine/mine.vue:254", "收藏数量:", favoritesCount);
      const followList = common_vendor.index.getStorageSync("followArtisansList") || [];
      this.stats.followArtisans = followList.length;
      common_vendor.index.__f__("log", "at pages/mine/mine.vue:259", "关注数量:", followList.length);
      const ordersList = common_vendor.index.getStorageSync("ordersList") || [];
      this.stats.orders = ordersList.length;
      this.pendingOrders = ordersList.filter(
        (order) => order.status === "pending" || order.status === "待付款"
      ).length;
      common_vendor.index.__f__("log", "at pages/mine/mine.vue:269", "订单数量:", ordersList.length, "待付款:", this.pendingOrders);
      const myCourses = common_vendor.index.getStorageSync("myCourses") || [];
      if (myCourses.length > 0) {
        const totalProgress = myCourses.reduce((sum, c) => sum + (c.progress || 0), 0);
        this.learningProgress = Math.round(totalProgress / myCourses.length);
        this.stats.learningDays = myCourses.length * 5 + 30;
      } else {
        this.learningProgress = 45;
        this.stats.learningDays = 36;
      }
      common_vendor.index.__f__("log", "at pages/mine/mine.vue:281", "学习进度:", this.learningProgress, "%");
      const blessings = common_vendor.index.getStorageSync("blessings") || [];
      this.blessingCount = blessings.filter((b) => !b.isRead).length;
      const stats = common_vendor.index.getStorageSync("userStats") || {};
      stats.favorites = this.stats.favorites;
      stats.followArtisans = this.stats.followArtisans;
      stats.orders = this.stats.orders;
      stats.learningDays = this.stats.learningDays;
      common_vendor.index.setStorageSync("userStats", stats);
      common_vendor.index.__f__("log", "at pages/mine/mine.vue:295", "========== 刷新完成 ==========");
      this.$forceUpdate();
    },
    // 加载用户信息
    loadUserInfo() {
      const storedInfo = common_vendor.index.getStorageSync("userInfo");
      if (storedInfo) {
        this.userInfo = {
          nickname: storedInfo.nickname || "非遗爱好者",
          phone: storedInfo.phone || "",
          registerTime: storedInfo.registerTime || "",
          avatarText: storedInfo.avatarText || (storedInfo.nickname ? storedInfo.nickname.charAt(0) : "遗"),
          avatarUrl: storedInfo.avatarUrl || "",
          level: storedInfo.level || "Lv.1 · 非遗爱好者"
        };
      }
      common_vendor.index.request({
        url: config.API_BASE_URL + "/user/info",
        method: "GET",
        data: { userId: this.userId },
        timeout: 5e3,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const data = res.data.data;
            this.userInfo.nickname = data.nickname || this.userInfo.nickname;
            this.userInfo.phone = data.phone || this.userInfo.phone;
            this.userInfo.registerTime = data.registerTime || this.userInfo.registerTime;
            this.userInfo.level = data.level || "Lv.1 · 非遗爱好者";
            common_vendor.index.setStorageSync("userInfo", this.userInfo);
          }
        }
      });
    },
    // 添加事件监听
    addEventListeners() {
      common_vendor.index.$on("updateFollowCount", (data) => {
        common_vendor.index.__f__("log", "at pages/mine/mine.vue:335", "收到关注数量更新:", data.count);
        this.stats.followArtisans = data.count;
        const stats = common_vendor.index.getStorageSync("userStats") || {};
        stats.followArtisans = data.count;
        common_vendor.index.setStorageSync("userStats", stats);
        this.$forceUpdate();
      });
      common_vendor.index.$on("updateFavoriteCount", (data) => {
        common_vendor.index.__f__("log", "at pages/mine/mine.vue:345", "收到收藏数量更新:", data.count);
        this.stats.favorites = data.count;
        const stats = common_vendor.index.getStorageSync("userStats") || {};
        stats.favorites = data.count;
        common_vendor.index.setStorageSync("userStats", stats);
        this.$forceUpdate();
      });
      common_vendor.index.$on("updateOrderCount", (data) => {
        common_vendor.index.__f__("log", "at pages/mine/mine.vue:355", "收到订单数量更新:", data.count);
        this.stats.orders = data.count;
        const stats = common_vendor.index.getStorageSync("userStats") || {};
        stats.orders = data.count;
        common_vendor.index.setStorageSync("userStats", stats);
        this.$forceUpdate();
      });
      common_vendor.index.$on("updateLearningProgress", (data) => {
        common_vendor.index.__f__("log", "at pages/mine/mine.vue:365", "收到学习进度更新:", data);
        this.learningProgress = data.progress;
        this.stats.learningDays = data.days;
        this.$forceUpdate();
      });
      common_vendor.index.$on("refreshUserStats", () => {
        this.refreshAllStats();
      });
    },
    // 移除事件监听
    removeEventListeners() {
      common_vendor.index.$off("updateFollowCount");
      common_vendor.index.$off("updateFavoriteCount");
      common_vendor.index.$off("updateOrderCount");
      common_vendor.index.$off("updateLearningProgress");
      common_vendor.index.$off("refreshUserStats");
    },
    // 编辑头像
    editAvatar() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          common_vendor.index.showLoading({ title: "上传中..." });
          this.userInfo.avatarUrl = tempFilePath;
          this.userInfo.avatarText = "";
          const userInfo = common_vendor.index.getStorageSync("userInfo") || {};
          userInfo.avatarUrl = tempFilePath;
          userInfo.avatarText = "";
          common_vendor.index.setStorageSync("userInfo", userInfo);
          common_vendor.index.hideLoading();
          common_vendor.index.showToast({ title: "头像更新成功", icon: "success" });
          common_vendor.index.uploadFile({
            url: config.API_BASE_URL + "/user/avatar",
            filePath: tempFilePath,
            name: "file",
            formData: { userId: this.userId },
            fail: () => {
              common_vendor.index.__f__("log", "at pages/mine/mine.vue:412", "后端上传失败，已保存到本地");
            }
          });
        }
      });
    },
    showMyQRCode() {
      common_vendor.index.showModal({
        title: "我的非遗名片",
        content: "扫码即可查看我的收藏、评价和匠人故事",
        confirmText: "生成名片",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showToast({ title: "名片生成中", icon: "none" });
          }
        }
      });
    },
    goToPersonalInfo() {
      common_vendor.index.navigateTo({ url: "/pages/mine/interact/info" });
    },
    goToMyOrders() {
      common_vendor.index.navigateTo({ url: "/pages/mine/trade/orders" });
    },
    goToMyCart() {
      common_vendor.index.navigateTo({ url: "/pages/mine/trade/cart" });
    },
    goToMyGoods() {
      common_vendor.index.navigateTo({ url: "/pages/mine/trade/goods" });
    },
    goToMyCourses() {
      common_vendor.index.navigateTo({ url: "/pages/mine/trade/courses" });
    },
    goToMyLearning() {
      common_vendor.index.navigateTo({ url: "/pages/mine/trade/courses" });
    },
    goToAddress() {
      common_vendor.index.navigateTo({ url: "/pages/mine/trade/address" });
    },
    goToFavorites() {
      common_vendor.index.navigateTo({ url: "/pages/mine/interact/favorites" });
    },
    goToFollowArtisans() {
      common_vendor.index.navigateTo({ url: "/pages/mine/interact/follow" });
    },
    goToMyComments() {
      common_vendor.index.navigateTo({ url: "/pages/mine/interact/comments" });
    },
    goToMyPosts() {
      common_vendor.index.navigateTo({ url: "/pages/mine/interact/posts" });
    },
    goToReceivedBlessings() {
      common_vendor.index.navigateTo({ url: "/pages/mine/interact/blessings" });
    },
    goToCustomerService() {
      common_vendor.index.navigateTo({ url: "/pages/mine/service/customerService" });
    },
    goToAbout() {
      common_vendor.index.navigateTo({ url: "/pages/mine/service/about" });
    },
    goToFeedback() {
      common_vendor.index.navigateTo({ url: "/pages/mine/service/feedback" });
    },
    handleLogout() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要退出登录吗？",
        confirmColor: "#d4af37",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("userInfo");
            common_vendor.index.removeStorageSync("token");
            common_vendor.index.removeStorageSync("userId");
            common_vendor.index.removeStorageSync("userStats");
            common_vendor.index.removeStorageSync("favoritesList");
            common_vendor.index.removeStorageSync("followArtisansList");
            common_vendor.index.removeStorageSync("ordersList");
            common_vendor.index.removeStorageSync("cartList");
            common_vendor.index.removeStorageSync("learningDays");
            common_vendor.index.removeStorageSync("myCourses");
            common_vendor.index.showToast({ title: "已退出登录", icon: "success", duration: 1500 });
            setTimeout(() => {
              common_vendor.index.reLaunch({ url: "/pages/splash/splash" });
            }, 1500);
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.userInfo.avatarUrl
  }, $data.userInfo.avatarUrl ? {
    b: $data.userInfo.avatarUrl
  } : {
    c: common_vendor.t($data.userInfo.avatarText || ($data.userInfo.nickname ? $data.userInfo.nickname.charAt(0) : "遗"))
  }, {
    d: common_vendor.o((...args) => $options.editAvatar && $options.editAvatar(...args)),
    e: common_vendor.t($data.userInfo.nickname),
    f: common_vendor.t($data.userInfo.level),
    g: common_vendor.t($data.userInfo.phone),
    h: common_vendor.t($options.formatTime($data.userInfo.registerTime)),
    i: common_vendor.o((...args) => $options.goToPersonalInfo && $options.goToPersonalInfo(...args)),
    j: common_vendor.o((...args) => $options.showMyQRCode && $options.showMyQRCode(...args)),
    k: common_vendor.t($data.stats.favorites || 0),
    l: common_vendor.o((...args) => $options.goToFavorites && $options.goToFavorites(...args)),
    m: common_vendor.t($data.stats.followArtisans || 0),
    n: common_vendor.o((...args) => $options.goToFollowArtisans && $options.goToFollowArtisans(...args)),
    o: common_vendor.t($data.stats.orders || 0),
    p: common_vendor.o((...args) => $options.goToMyOrders && $options.goToMyOrders(...args)),
    q: common_vendor.t($data.stats.learningDays || 36),
    r: $data.pendingOrders > 0
  }, $data.pendingOrders > 0 ? {
    s: common_vendor.t($data.pendingOrders)
  } : {}, {
    t: common_vendor.o((...args) => $options.goToMyOrders && $options.goToMyOrders(...args)),
    v: common_vendor.o((...args) => $options.goToMyCart && $options.goToMyCart(...args)),
    w: common_vendor.o((...args) => $options.goToMyGoods && $options.goToMyGoods(...args)),
    x: $data.learningProgress > 0
  }, $data.learningProgress > 0 ? {
    y: common_vendor.t($data.learningProgress)
  } : {}, {
    z: common_vendor.o((...args) => $options.goToMyCourses && $options.goToMyCourses(...args)),
    A: common_vendor.o((...args) => $options.goToAddress && $options.goToAddress(...args)),
    B: common_vendor.o((...args) => $options.goToMyComments && $options.goToMyComments(...args)),
    C: common_vendor.o((...args) => $options.goToMyPosts && $options.goToMyPosts(...args)),
    D: $data.blessingCount > 0
  }, $data.blessingCount > 0 ? {
    E: common_vendor.t($data.blessingCount)
  } : {}, {
    F: common_vendor.o((...args) => $options.goToReceivedBlessings && $options.goToReceivedBlessings(...args)),
    G: common_vendor.o((...args) => $options.goToCustomerService && $options.goToCustomerService(...args)),
    H: common_vendor.o((...args) => $options.goToAbout && $options.goToAbout(...args)),
    I: common_vendor.o((...args) => $options.goToFeedback && $options.goToFeedback(...args)),
    J: common_vendor.o((...args) => $options.handleLogout && $options.handleLogout(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-7c2ebfa5"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/mine/mine.js.map
