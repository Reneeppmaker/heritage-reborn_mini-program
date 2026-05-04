"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      followList: [],
      userId: null,
      loading: false,
      page: 1,
      pageSize: 20,
      hasMore: true
    };
  },
  onLoad() {
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
    this.loadFollowList();
    common_vendor.index.$on("refreshFollowList", () => {
      common_vendor.index.__f__("log", "at pages/mine/interact/follow.vue:67", "收到刷新关注列表事件");
      this.page = 1;
      this.hasMore = true;
      this.loadFollowList();
    });
  },
  onShow() {
    if (this.followList.length > 0) {
      this.refreshList();
    } else {
      this.loadFollowList();
    }
    common_vendor.index.$emit("refreshUserStats");
  },
  onUnload() {
    common_vendor.index.$off("refreshFollowList");
  },
  onPullDownRefresh() {
    this.page = 1;
    this.hasMore = true;
    this.loadFollowList(true);
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
    }, 1e3);
  },
  methods: {
    // 静默刷新
    refreshList() {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/follow/list",
        method: "GET",
        data: {
          userId: this.userId,
          page: 1,
          pageSize: this.pageSize
        },
        timeout: 5e3,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const newList = this.formatFollowList(res.data.data);
            this.followList = newList;
            common_vendor.index.setStorageSync("followArtisansList", this.followList);
            this.updateFollowCount();
          }
        }
      });
    },
    // 加载关注列表
    loadFollowList(isRefresh = false) {
      if (this.loading)
        return;
      if (!isRefresh && this.page > 1 && !this.hasMore)
        return;
      this.loading = true;
      if (!isRefresh) {
        common_vendor.index.showLoading({ title: "加载中..." });
      }
      common_vendor.index.request({
        url: config.API_BASE_URL + "/follow/list",
        method: "GET",
        data: {
          userId: this.userId,
          page: this.page,
          pageSize: this.pageSize
        },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          if (res.data && res.data.code === 200) {
            let dataList = [];
            if (res.data.data) {
              if (Array.isArray(res.data.data)) {
                dataList = res.data.data;
              } else if (res.data.data.list && Array.isArray(res.data.data.list)) {
                dataList = res.data.data.list;
              }
            }
            const newList = this.formatFollowList(dataList);
            if (this.page === 1 || isRefresh) {
              this.followList = newList;
            } else {
              this.followList = [...this.followList, ...newList];
            }
            this.hasMore = dataList.length === this.pageSize;
            common_vendor.index.setStorageSync("followArtisansList", this.followList);
            this.updateFollowCount();
          } else {
            this.loadLocalFollowList();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          common_vendor.index.__f__("log", "at pages/mine/interact/follow.vue:179", "请求后端失败，使用本地数据", err);
          this.loadLocalFollowList();
        }
      });
    },
    // 格式化关注列表数据（修复：添加防御性判断）
    formatFollowList(list) {
      const safeList = Array.isArray(list) ? list : [];
      return safeList.map((item) => ({
        id: item.artisanId || item.id,
        name: item.name || "非遗匠人",
        level: item.level || item.skill || "非遗传承人",
        skill: item.skill,
        avatar: item.avatar || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
        description: item.description || item.desc || "传承非遗技艺",
        fansCount: item.fansCount || 0,
        workCount: item.workCount || 0,
        isOnline: item.isOnline || false,
        followId: item.followId
      }));
    },
    // 从本地加载（备用）
    loadLocalFollowList() {
      const localFollow = common_vendor.index.getStorageSync("followArtisansList");
      if (localFollow && localFollow.length) {
        this.followList = localFollow;
        common_vendor.index.__f__("log", "at pages/mine/interact/follow.vue:209", "使用本地关注列表，长度:", this.followList.length);
      } else {
        const defaultList = [
          {
            id: 1,
            name: "李慧珍",
            level: "非遗剪纸传承人",
            skill: "剪纸技艺传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png",
            description: "72岁 · 50年剪纸经验，用一把剪刀记录岁月变迁",
            fansCount: 23e3,
            workCount: 24,
            isOnline: true
          },
          {
            id: 2,
            name: "盘秀英",
            level: "瑶族刺绣省级传承人",
            skill: "瑶族刺绣传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg",
            description: "65岁 · 60年刺绣经验，一针一线绣出瑶族文化",
            fansCount: 18e3,
            workCount: 18,
            isOnline: false
          },
          {
            id: 3,
            name: "陈光明",
            level: "传统花灯制作匠人",
            skill: "花灯匠人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg",
            description: "68岁 · 50年花灯经验，点亮传统之光",
            fansCount: 9200,
            workCount: 12,
            isOnline: true
          }
        ];
        this.followList = defaultList;
        common_vendor.index.setStorageSync("followArtisansList", this.followList);
        const idArray = this.followList.map((f) => f.id);
        common_vendor.index.setStorageSync("followArtisans", idArray);
      }
      this.updateFollowCount();
    },
    // 更新关注数量统计
    updateFollowCount() {
      const newCount = this.followList.length;
      common_vendor.index.__f__("log", "at pages/mine/interact/follow.vue:261", "更新关注数量:", newCount);
      const stats = common_vendor.index.getStorageSync("userStats") || {};
      stats.followArtisans = newCount;
      common_vendor.index.setStorageSync("userStats", stats);
      common_vendor.index.$emit("updateFollowCount", { count: newCount });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/follow/count/update",
        method: "POST",
        data: { userId: this.userId, count: newCount }
      });
    },
    // 取消关注
    handleUnfollow(item) {
      common_vendor.index.showModal({
        title: "取消关注",
        content: `确定要取消关注「${item.name}」吗？`,
        confirmColor: "#d4af37",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "取消中..." });
            const index = this.followList.findIndex((f) => f.id === item.id);
            if (index !== -1) {
              this.followList.splice(index, 1);
            }
            common_vendor.index.setStorageSync("followArtisansList", this.followList);
            this.updateFollowCount();
            common_vendor.index.$emit("updateFollowCount", { count: this.followList.length });
            common_vendor.index.$emit("refreshUserStats");
            common_vendor.index.request({
              url: config.API_BASE_URL + "/follow/remove",
              method: "DELETE",
              data: {
                userId: this.userId,
                artisanId: item.id
              },
              complete: () => {
                common_vendor.index.hideLoading();
                common_vendor.index.showToast({ title: "已取消关注", icon: "success" });
              }
            });
          }
        }
      });
    },
    // 跳转匠人详情
    goToArtisanDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/artisan/detail/detail?id=${id}`
      });
    },
    // 去探索
    goToExplore() {
      common_vendor.index.switchTab({
        url: "/pages/mall/mall"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.followList.length),
    b: common_vendor.f($data.followList, (item, k0, i0) => {
      return common_vendor.e({
        a: item.avatar,
        b: item.isOnline
      }, item.isOnline ? {} : {}, {
        c: common_vendor.t(item.name),
        d: common_vendor.t(item.level),
        e: common_vendor.t(item.description),
        f: common_vendor.t(item.fansCount),
        g: common_vendor.t(item.workCount),
        h: common_vendor.o(($event) => $options.handleUnfollow(item), item.id),
        i: item.id,
        j: common_vendor.o(($event) => $options.goToArtisanDetail(item.id), item.id)
      });
    }),
    c: $data.followList.length === 0 && !$data.loading
  }, $data.followList.length === 0 && !$data.loading ? {
    d: common_vendor.o((...args) => $options.goToExplore && $options.goToExplore(...args))
  } : {}, {
    e: $data.loading
  }, $data.loading ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-ed3bc433"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/interact/follow.js.map
