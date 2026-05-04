"use strict";
const common_vendor = require("../../common/vendor.js");
const config = require("../../config.js");
const _sfc_main = {
  data() {
    return {
      goodsId: "",
      goodsName: "",
      goodsImage: "",
      price: "0",
      description: "",
      isFavorited: false,
      isFollowed: false,
      hasPurchased: false,
      artist: { name: "", age: "", title: "", avatar: "" },
      comments: [],
      showCommentModal: false,
      commentText: ""
    };
  },
  onLoad(options) {
    this.goodsId = options.id;
    this.goodsName = options.name;
    this.checkPurchaseStatus();
    this.loadGoodsDetail();
    this.loadFavoriteStatus();
    this.loadFollowStatus();
    this.loadComments();
  },
  onShareAppMessage() {
    return {
      title: this.goodsName + " - 遗脉新生",
      path: "/pages/detail/detail?id=" + this.goodsId + "&name=" + this.goodsName,
      imageUrl: this.goodsImage || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png"
    };
  },
  onShareTimeline() {
    return {
      title: this.goodsName + " - 遗脉新生",
      query: "id=" + this.goodsId + "&name=" + this.goodsName,
      imageUrl: this.goodsImage || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png"
    };
  },
  methods: {
    goToStory() {
      common_vendor.index.navigateTo({ url: `/pages/story/story?id=${this.goodsId}&name=${this.goodsName}` });
    },
    checkPurchaseStatus() {
      const orders = common_vendor.index.getStorageSync("ordersList") || [];
      this.hasPurchased = orders.some(
        (order) => order.status === "completed" && order.goodsList && order.goodsList.some((g) => g.id == this.goodsId)
      );
    },
    showBuyTip() {
      common_vendor.index.showModal({
        title: "提示",
        content: "购买后可评价该商品",
        confirmText: "去购买",
        success: (res) => {
          if (res.confirm)
            this.buyNow();
        }
      });
    },
    loadGoodsDetail() {
      common_vendor.index.showLoading({ title: "加载中..." });
      this.loadLocalData();
      common_vendor.index.hideLoading();
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/detail/" + this.goodsId,
        method: "GET",
        timeout: 5e3,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const goods = res.data.data;
            this.goodsName = goods.name;
            this.price = goods.price;
            this.goodsImage = (goods.image || "").replace("/static", "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static");
            this.description = goods.description || "暂无商品简介";
            this.setArtistByCategory(goods.category, goods.artist);
          }
        }
      });
    },
    setArtistByCategory(category, artistName) {
      if (this.goodsName && this.goodsName.includes("松鹤延年")) {
        this.artist = { name: "李慧珍", age: 72, title: "非遗剪纸传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png" };
      } else if (this.goodsName && this.goodsName.includes("盘王印")) {
        this.artist = { name: "盘秀英", age: 65, title: "瑶族刺绣省级传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg" };
      } else if (this.goodsName && this.goodsName.includes("花灯")) {
        this.artist = { name: "陈光明", age: 68, title: "传统花灯制作匠人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg" };
      } else if (category === "剪纸") {
        this.artist = { name: "李慧珍", age: 72, title: "非遗剪纸传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png" };
      } else if (category === "刺绣") {
        this.artist = { name: "盘秀英", age: 65, title: "瑶族刺绣省级传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg" };
      } else if (category === "花灯") {
        this.artist = { name: "陈光明", age: 68, title: "传统花灯制作匠人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg" };
      } else {
        this.artist = { name: artistName || "非遗匠人", age: 60, title: "非遗手艺人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png" };
      }
    },
    loadLocalData() {
      const goodsMap = {
        1: {
          name: "松鹤延年",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png",
          price: "299",
          description: "耗时一周精心创作，承载健康长寿的美好祝愿",
          artist: { name: "李慧珍", age: 72, title: "非遗剪纸传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png" }
        },
        2: {
          name: "瑶族盘王印",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png",
          price: "399",
          description: "瑶族传统刺绣纹样，寓意吉祥平安",
          artist: { name: "盘秀英", age: 65, title: "瑶族刺绣省级传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg" }
        },
        3: {
          name: "双凤朝阳花灯",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png",
          price: "159",
          description: "传统花灯技艺，节日氛围浓厚",
          artist: { name: "陈光明", age: 68, title: "传统花灯制作匠人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg" }
        }
      };
      const data = goodsMap[this.goodsId];
      if (data) {
        this.goodsName = data.name;
        this.goodsImage = data.image;
        this.price = data.price;
        this.description = data.description;
        this.artist = data.artist;
      }
    },
    loadComments() {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/review/goods/" + this.goodsId,
        method: "GET",
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            this.comments = res.data.data.map((item) => ({
              id: item.id,
              user: item.userName || "用户",
              time: this.formatTime(item.createTime),
              content: item.content
            }));
          } else {
            this.loadLocalComments();
          }
        },
        fail: () => {
          this.loadLocalComments();
        }
      });
    },
    loadLocalComments() {
      this.comments = [
        { id: 1, user: "非遗爱好者", time: "3天前", content: "收到作品非常感动，感受到了非遗的魅力！" },
        { id: 2, user: "文化传承者", time: "5天前", content: "作品很精美，还收到了匠人的语音祝福！" }
      ];
    },
    formatTime(time) {
      if (!time)
        return "刚刚";
      const date = new Date(time);
      const diff = /* @__PURE__ */ new Date() - date;
      const days = Math.floor(diff / (1e3 * 60 * 60 * 24));
      if (days === 0)
        return "今天";
      if (days === 1)
        return "昨天";
      if (days < 7)
        return days + "天前";
      return date.toLocaleDateString();
    },
    loadFavoriteStatus() {
      const favoritesList = common_vendor.index.getStorageSync("favoritesList");
      if (favoritesList && favoritesList.goods) {
        this.isFavorited = favoritesList.goods.some((item) => item.goodsId == this.goodsId);
      }
    },
    saveFavoriteStatus() {
      let favorites = common_vendor.index.getStorageSync("favoritesList") || { goods: [], artisan: [], course: [] };
      if (!favorites.goods)
        favorites.goods = [];
      const index = favorites.goods.findIndex((item) => item.goodsId == this.goodsId);
      if (this.isFavorited && index === -1) {
        favorites.goods.unshift({
          id: Date.now(),
          goodsId: this.goodsId,
          goodsName: this.goodsName,
          name: this.goodsName,
          artist: this.artist.name,
          price: this.price,
          image: this.goodsImage,
          favoriteTime: Date.now()
        });
      } else if (!this.isFavorited && index !== -1) {
        favorites.goods.splice(index, 1);
      }
      common_vendor.index.setStorageSync("favoritesList", favorites);
      this.updateFavoriteCount();
    },
    updateFavoriteCount() {
      const favorites = common_vendor.index.getStorageSync("favoritesList") || { goods: [], artisan: [], course: [] };
      const count = favorites.goods.length + favorites.artisan.length + favorites.course.length;
      common_vendor.index.$emit("updateFavoriteCount", { count });
    },
    loadFollowStatus() {
      let follows = common_vendor.index.getStorageSync("followArtisans");
      if (!Array.isArray(follows))
        follows = [];
      this.isFollowed = follows.includes(this.artist.name);
    },
    saveFollowStatus() {
      let follows = common_vendor.index.getStorageSync("followArtisans");
      if (!Array.isArray(follows))
        follows = [];
      if (this.isFollowed && !follows.includes(this.artist.name))
        follows.push(this.artist.name);
      else if (!this.isFollowed) {
        const index = follows.indexOf(this.artist.name);
        if (index > -1)
          follows.splice(index, 1);
      }
      common_vendor.index.setStorageSync("followArtisans", follows);
    },
    toggleFavorite() {
      this.isFavorited = !this.isFavorited;
      this.saveFavoriteStatus();
      common_vendor.index.showToast({ title: this.isFavorited ? "已收藏" : "已取消收藏", icon: "success" });
    },
    toggleFollow() {
      this.isFollowed = !this.isFollowed;
      this.saveFollowStatus();
      common_vendor.index.showToast({ title: this.isFollowed ? "已关注" + this.artist.name : "已取消关注", icon: "success" });
    },
    writeComment() {
      if (!this.hasPurchased) {
        this.showBuyTip();
        return;
      }
      this.commentText = "";
      this.showCommentModal = true;
    },
    closeModal() {
      this.showCommentModal = false;
      this.commentText = "";
    },
    submitComment() {
      if (!this.commentText.trim()) {
        common_vendor.index.showToast({ title: "请输入评价内容", icon: "none" });
        return;
      }
      this.comments.unshift({ id: Date.now(), user: "我", time: "刚刚", content: this.commentText.trim() });
      this.showCommentModal = false;
      this.commentText = "";
      common_vendor.index.showToast({ title: "评价成功", icon: "success" });
    },
    addToCart() {
      common_vendor.index.showToast({ title: "已加入购物车", icon: "success" });
    },
    buyNow() {
      common_vendor.index.navigateTo({ url: `/pages/order/confirm?goodsId=${this.goodsId}` });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goToStory && $options.goToStory(...args)),
    b: "url(" + $data.goodsImage + ")",
    c: common_vendor.t($data.goodsName),
    d: $data.artist.avatar || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
    e: common_vendor.t($data.artist.name),
    f: common_vendor.t($data.artist.age),
    g: common_vendor.t($data.artist.title),
    h: common_vendor.t($data.isFollowed ? "已关注" : "+ 关注"),
    i: $data.isFollowed ? 1 : "",
    j: common_vendor.o((...args) => $options.toggleFollow && $options.toggleFollow(...args)),
    k: common_vendor.t($data.price),
    l: common_vendor.t($data.description),
    m: common_vendor.f($data.comments, (comment, k0, i0) => {
      return {
        a: common_vendor.t(comment.user),
        b: common_vendor.t(comment.time),
        c: common_vendor.t(comment.content),
        d: comment.id
      };
    }),
    n: $data.hasPurchased
  }, $data.hasPurchased ? {
    o: common_vendor.o((...args) => $options.writeComment && $options.writeComment(...args))
  } : {
    p: common_vendor.o((...args) => $options.showBuyTip && $options.showBuyTip(...args))
  }, {
    q: common_vendor.t($data.isFavorited ? "★" : "☆"),
    r: common_vendor.o((...args) => $options.toggleFavorite && $options.toggleFavorite(...args)),
    s: common_vendor.o((...args) => $options.addToCart && $options.addToCart(...args)),
    t: common_vendor.o((...args) => $options.buyNow && $options.buyNow(...args)),
    v: $data.showCommentModal
  }, $data.showCommentModal ? {
    w: common_vendor.o((...args) => $options.closeModal && $options.closeModal(...args)),
    x: $data.commentText,
    y: common_vendor.o(($event) => $data.commentText = $event.detail.value),
    z: common_vendor.t($data.commentText.length),
    A: common_vendor.o((...args) => $options.submitComment && $options.submitComment(...args)),
    B: common_vendor.o(() => {
    }),
    C: common_vendor.o((...args) => $options.closeModal && $options.closeModal(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-eca06f3c"]]);
_sfc_main.__runtimeHooks = 6;
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/detail/detail.js.map
