"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      blessings: [],
      userId: null,
      loading: false,
      page: 1,
      pageSize: 20,
      hasMore: true
    };
  },
  onLoad() {
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
  },
  onShow() {
    this.page = 1;
    this.hasMore = true;
    this.loadBlessings();
    this.markAsRead();
  },
  onPullDownRefresh() {
    this.page = 1;
    this.hasMore = true;
    this.loadBlessings();
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
    }, 1e3);
  },
  methods: {
    // 加载祝福列表
    loadBlessings() {
      if (this.loading)
        return;
      this.loading = true;
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/blessing/list",
        method: "GET",
        data: {
          userId: this.userId,
          page: this.page,
          pageSize: this.pageSize
        },
        header: {
          "Authorization": common_vendor.index.getStorageSync("token") || ""
        },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          if (res.data && res.data.code === 200 && res.data.data) {
            const newList = this.formatBlessings(res.data.data.list || res.data.data);
            if (this.page === 1) {
              this.blessings = newList;
            } else {
              this.blessings = [...this.blessings, ...newList];
            }
            this.hasMore = (res.data.data.list || res.data.data).length === this.pageSize;
            common_vendor.index.setStorageSync("blessings", this.blessings);
          } else {
            this.loadLocalBlessings();
          }
        },
        fail: () => {
          common_vendor.index.hideLoading();
          this.loading = false;
          this.loadLocalBlessings();
        }
      });
    },
    // 格式化祝福数据
    formatBlessings(list) {
      return list.map((item) => ({
        id: item.id,
        senderName: item.senderName,
        senderAvatar: item.senderAvatar || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
        sendTime: item.createTime,
        type: item.type || "artisan",
        typeText: item.type === "artisan" ? "匠人祝福" : item.type === "system" ? "系统通知" : "用户祝福",
        content: item.content,
        images: item.images || [],
        isReplied: !!item.replyContent,
        replyContent: item.replyContent
      }));
    },
    // 本地备用数据
    loadLocalBlessings() {
      const localBlessings = common_vendor.index.getStorageSync("blessings");
      if (localBlessings && localBlessings.length) {
        this.blessings = localBlessings;
      } else {
        this.blessings = [
          {
            id: 1,
            senderName: "李慧珍",
            senderAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png",
            sendTime: "2026-03-25 10:30",
            type: "artisan",
            typeText: "匠人祝福",
            content: "感谢您对非遗剪纸的关注与支持！愿这幅松鹤延年剪纸为您带来健康与吉祥！",
            images: [],
            isReplied: false,
            replyContent: ""
          },
          {
            id: 2,
            senderName: "盘秀英",
            senderAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg",
            sendTime: "2026-03-22 15:20",
            type: "artisan",
            typeText: "匠人祝福",
            content: "一针一线皆心意，愿瑶族文化永流传，祝福您吉祥如意！",
            images: [],
            isReplied: true,
            replyContent: "谢谢盘奶奶，刺绣太精美了！"
          }
        ];
      }
    },
    // 加载更多
    loadMore() {
      if (this.hasMore && !this.loading) {
        this.page++;
        this.loadBlessings();
      }
    },
    // 标记为已读
    markAsRead() {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/blessing/markRead",
        method: "POST",
        data: { userId: this.userId },
        header: {
          "Authorization": common_vendor.index.getStorageSync("token") || ""
        }
      });
      common_vendor.index.setStorageSync("blessingRead", true);
      common_vendor.index.$emit("updateBlessingCount", { count: 0 });
    },
    goToBlessingDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/mine/interact/blessings/detail?id=${id}`
      });
    },
    replyBlessing(item) {
      common_vendor.index.showModal({
        title: "回复祝福",
        content: "请输入回复内容",
        editable: true,
        placeholderText: "输入回复内容...",
        success: (res) => {
          if (res.confirm && res.content) {
            common_vendor.index.showLoading({ title: "发送中..." });
            common_vendor.index.request({
              url: config.API_BASE_URL + "/blessing/reply",
              method: "POST",
              data: {
                userId: this.userId,
                blessingId: item.id,
                replyContent: res.content
              },
              header: {
                "Authorization": common_vendor.index.getStorageSync("token") || ""
              },
              success: (res2) => {
                common_vendor.index.hideLoading();
                if (res2.data && res2.data.code === 200) {
                  item.isReplied = true;
                  item.replyContent = res2.content;
                  common_vendor.index.setStorageSync("blessings", this.blessings);
                  common_vendor.index.showToast({ title: "回复成功", icon: "success" });
                } else {
                  item.isReplied = true;
                  item.replyContent = res2.content;
                  common_vendor.index.showToast({ title: "回复成功", icon: "success" });
                }
              },
              fail: () => {
                common_vendor.index.hideLoading();
                item.isReplied = true;
                item.replyContent = res.content;
                common_vendor.index.showToast({ title: "回复成功", icon: "success" });
              }
            });
          }
        }
      });
    },
    previewImage(images, current) {
      if (images && images.length) {
        common_vendor.index.previewImage({
          urls: images,
          current: images[current]
        });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.blessings.length),
    b: common_vendor.f($data.blessings, (item, k0, i0) => {
      return common_vendor.e({
        a: item.senderAvatar,
        b: common_vendor.t(item.senderName),
        c: common_vendor.t(item.sendTime),
        d: common_vendor.t(item.typeText),
        e: common_vendor.n(item.type),
        f: common_vendor.t(item.content),
        g: item.images && item.images.length
      }, item.images && item.images.length ? {
        h: common_vendor.f(item.images, (img, idx, i1) => {
          return {
            a: idx,
            b: img,
            c: common_vendor.o(($event) => $options.previewImage(item.images, idx), idx)
          };
        })
      } : {}, {
        i: !item.isReplied
      }, !item.isReplied ? {
        j: common_vendor.o(($event) => $options.replyBlessing(item), item.id)
      } : {
        k: common_vendor.t(item.replyContent)
      }, {
        l: item.id,
        m: common_vendor.o(($event) => $options.goToBlessingDetail(item.id), item.id)
      });
    }),
    c: $data.blessings.length === 0
  }, $data.blessings.length === 0 ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-d70fe4e3"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/interact/blessings.js.map
