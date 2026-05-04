"use strict";
const common_vendor = require("../../common/vendor.js");
const config = require("../../config.js");
const _sfc_main = {
  data() {
    return {
      searchKeyword: "",
      isLoading: false,
      originalGoodsList: [],
      banners: [
        { title: "松鹤延年", desc: "72岁李阿姨·50年剪纸人生", bgColor: "#8B4513", image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png" },
        { title: "瑶族刺绣", desc: "一针一线，传承千年文化", bgColor: "#CD853F", image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png" },
        { title: "传统花灯", desc: "点亮非遗之光", bgColor: "#B8860B", image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png" }
      ],
      categoryList: [
        { name: "剪纸", emoji: "✂️", bgColor: "#E6D5B8" },
        { name: "瑶族刺绣", emoji: "🪡", bgColor: "#F0D8B0" },
        { name: "花灯", emoji: "🏮", bgColor: "#F5DEB3" },
        { name: "更多非遗", emoji: "🎨", bgColor: "#FAEBD7" }
      ],
      storyList: [],
      artisanList: [
        { id: 1, name: "李慧珍", skill: "剪纸传承人", emoji: "✂️", isFollowed: false, avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png" },
        { id: 2, name: "盘秀英", skill: "瑶族刺绣", emoji: "🪡", isFollowed: false, avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg" },
        { id: 3, name: "陈光明", skill: "花灯匠人", emoji: "🏮", isFollowed: false, avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg" },
        { id: 4, name: "王巧云", skill: "剪纸新秀", emoji: "✂️", isFollowed: false, avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/wangqiaoyun.png" }
      ],
      posts: [
        { id: 1, userName: "非遗小迷妹", userAvatar: "🌸", time: "2小时前", content: "收到了李阿姨的松鹤延年剪纸，太精美了！扫了二维码看了制作视频，真的很感动❤️", likes: 56, comments: 12, isLiked: false },
        { id: 2, userName: "文化传承者", userAvatar: "📖", time: "昨天", content: "认领了盘奶奶，收到了她亲手制作的刺绣小礼物，还有语音祝福！太温暖了", likes: 89, comments: 23, isLiked: false },
        { id: 3, userName: "花灯爱好者", userAvatar: "🏮", time: "昨天", content: "陈爷爷的花灯真的太美了，传统工艺不能丢！", likes: 45, comments: 8, isLiked: false }
      ]
    };
  },
  onLoad() {
    this.loadFollowStatus();
    this.loadGoodsList();
  },
  onShow() {
    this.loadFollowStatus();
  },
  onPullDownRefresh() {
    this.loadGoodsList();
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
      common_vendor.index.showToast({ title: "刷新成功", icon: "success" });
    }, 1e3);
  },
  methods: {
    onImageError(e) {
      common_vendor.index.__f__("log", "at pages/index/index.vue:166", "图片加载失败");
    },
    // 一物一码 - 扫码查看故事
    scanQRCode(item) {
      common_vendor.index.showModal({
        title: "一物一码",
        content: `商品：${item.name}
唯一ID：${item.id}

扫描二维码即可查看完整匠人故事、制作过程和文化内涵`,
        confirmText: "查看故事",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.navigateTo({ url: `/pages/story/story?id=${item.id}&name=${item.name}` });
          }
        }
      });
    },
    formatCategory(cat) {
      if (cat === "papercut")
        return "剪纸";
      if (cat === "embroidery")
        return "刺绣";
      if (cat === "lantern")
        return "花灯";
      return cat;
    },
    getCategoryBgColor(category) {
      if (category === "剪纸")
        return "#E6D5B8";
      if (category === "刺绣")
        return "#F0D8B0";
      if (category === "花灯")
        return "#F5DEB3";
      return "#E6D5B8";
    },
    // 从后端加载商品列表
    loadGoodsList() {
      this.isLoading = true;
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/list",
        method: "GET",
        timeout: 8e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          this.isLoading = false;
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            this.originalGoodsList = res.data.data.map((item) => ({
              id: item.id,
              name: item.name,
              category: this.formatCategory(item.category),
              artist: this.formatArtistName(item.artist),
              age: 60,
              bgColor: this.getCategoryBgColor(this.formatCategory(item.category)),
              price: item.price,
              image: (item.image || "").replace("/static", "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static"),
              shortStory: item.description || item.name + "，感受非遗文化的魅力"
            }));
            this.storyList = [...this.originalGoodsList];
          } else {
            this.loadLocalGoods();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          this.isLoading = false;
          common_vendor.index.__f__("log", "at pages/index/index.vue:229", "请求后端失败，使用本地数据", err);
          this.loadLocalGoods();
          common_vendor.index.showToast({ title: "使用本地数据", icon: "none" });
        }
      });
    },
    formatArtistName(artist) {
      if (!artist)
        return "非遗匠人";
      if (typeof artist === "string")
        return artist;
      if (typeof artist === "object") {
        return Object.values(artist).join("");
      }
      return "非遗匠人";
    },
    loadLocalGoods() {
      this.originalGoodsList = [
        { id: 1, name: "松鹤延年", category: "剪纸", artist: "李慧珍", age: 72, bgColor: "#E6D5B8", price: "299", image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png", shortStory: "耗时一周精心创作，承载健康长寿的美好祝愿" },
        { id: 2, name: "瑶族盘王印", category: "刺绣", artist: "盘秀英", age: 65, bgColor: "#F0D8B0", price: "399", image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png", shortStory: "瑶族传统刺绣纹样，寓意吉祥平安" },
        { id: 3, name: "双凤朝阳花灯", category: "花灯", artist: "陈光明", age: 68, bgColor: "#F5DEB3", price: "159", image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png", shortStory: "传统花灯技艺，节日氛围浓厚" }
      ];
      this.storyList = [...this.originalGoodsList];
    },
    loadFollowStatus() {
      const followList = common_vendor.index.getStorageSync("followArtisansList") || [];
      const followedIds = followList.map((f) => Number(f.id));
      this.artisanList.forEach((item) => {
        item.isFollowed = followedIds.includes(Number(item.id));
      });
    },
    onSearch() {
      if (!this.searchKeyword.trim()) {
        common_vendor.index.showToast({ title: "请输入搜索内容", icon: "none" });
        return;
      }
      const keyword = this.searchKeyword.toLowerCase();
      this.storyList = this.originalGoodsList.filter(
        (item) => item.name.toLowerCase().includes(keyword) || item.artist.toLowerCase().includes(keyword)
      );
      if (this.storyList.length === 0) {
        common_vendor.index.showToast({ title: "未找到相关商品", icon: "none" });
      } else {
        common_vendor.index.showToast({ title: `找到${this.storyList.length}个商品`, icon: "success" });
      }
    },
    goToBanner(banner) {
      common_vendor.index.showToast({ title: banner.title, icon: "none" });
    },
    goToCategory(name) {
      common_vendor.index.showLoading({ title: "加载中..." });
      setTimeout(() => {
        common_vendor.index.hideLoading();
        let filteredList = [];
        if (name === "剪纸") {
          filteredList = this.originalGoodsList.filter((item) => item.category === "剪纸");
        } else if (name === "瑶族刺绣") {
          filteredList = this.originalGoodsList.filter((item) => item.category === "刺绣");
        } else if (name === "花灯") {
          filteredList = this.originalGoodsList.filter((item) => item.category === "花灯");
        } else {
          filteredList = [...this.originalGoodsList];
        }
        this.storyList = filteredList;
        if (this.storyList.length === 0) {
          common_vendor.index.showToast({ title: `${name}分类暂无作品`, icon: "none" });
        } else {
          common_vendor.index.showToast({ title: `${name} · ${this.storyList.length}件作品`, icon: "none" });
        }
      }, 200);
    },
    goToMore() {
      common_vendor.index.switchTab({ url: "/pages/mall/mall" });
    },
    goToArtisans() {
      common_vendor.index.showToast({ title: "更多匠人", icon: "none" });
    },
    goToCommunity() {
      common_vendor.index.showToast({ title: "更多动态", icon: "none" });
    },
    goToPost(id) {
      common_vendor.index.showToast({ title: "查看动态详情", icon: "none" });
    },
    goDetail(item) {
      common_vendor.index.navigateTo({ url: `/pages/detail/detail?id=${item.id}&name=${item.name}` });
    },
    goToArtisan(id) {
      const artisan = this.artisanList.find((a) => a.id === id);
      common_vendor.index.showToast({ title: `${artisan.name}的主页`, icon: "none" });
    },
    toggleFollow(item) {
      item.isFollowed = !item.isFollowed;
      let followList = common_vendor.index.getStorageSync("followArtisansList") || [];
      if (item.isFollowed) {
        const exists = followList.some((f) => Number(f.id) === Number(item.id));
        if (!exists) {
          followList.push({ id: item.id, name: item.name, skill: item.skill, avatar: item.avatar, followTime: (/* @__PURE__ */ new Date()).toISOString() });
          common_vendor.index.showToast({ title: `已关注${item.name}`, icon: "success" });
        }
      } else {
        const index = followList.findIndex((f) => Number(f.id) === Number(item.id));
        if (index > -1) {
          followList.splice(index, 1);
          common_vendor.index.showToast({ title: `已取消关注${item.name}`, icon: "none" });
        }
      }
      common_vendor.index.setStorageSync("followArtisansList", followList);
      const stats = common_vendor.index.getStorageSync("userStats") || {};
      stats.followArtisans = followList.length;
      common_vendor.index.setStorageSync("userStats", stats);
      common_vendor.index.$emit("updateFollowCount", { count: followList.length });
      this.$forceUpdate();
    },
    likePost(post) {
      post.isLiked = !post.isLiked;
      post.likes += post.isLiked ? 1 : -1;
      common_vendor.index.showToast({ title: post.isLiked ? "点赞成功" : "已取消点赞", icon: "none" });
    },
    commentPost(post) {
      common_vendor.index.showToast({ title: "评论功能开发中", icon: "none" });
    },
    sharePost(post) {
      common_vendor.index.showToast({ title: "分享功能开发中", icon: "none" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.onSearch && $options.onSearch(...args)),
    b: $data.searchKeyword,
    c: common_vendor.o(($event) => $data.searchKeyword = $event.detail.value),
    d: common_vendor.f($data.banners, (banner, index, i0) => {
      return {
        a: common_vendor.t(banner.title),
        b: common_vendor.t(banner.desc),
        c: "url(" + banner.image + ")",
        d: banner.bgColor,
        e: index,
        f: common_vendor.o(($event) => $options.goToBanner(banner), index)
      };
    }),
    e: common_vendor.f($data.categoryList, (item, index, i0) => {
      return {
        a: common_vendor.t(item.emoji),
        b: item.bgColor,
        c: common_vendor.t(item.name),
        d: index,
        e: common_vendor.o(($event) => $options.goToCategory(item.name), index)
      };
    }),
    f: common_vendor.o((...args) => $options.goToMore && $options.goToMore(...args)),
    g: $data.storyList.length > 0
  }, $data.storyList.length > 0 ? {
    h: common_vendor.f($data.storyList, (item, k0, i0) => {
      return {
        a: "url(" + item.image + ")",
        b: item.bgColor || "#d4af37",
        c: common_vendor.t(item.name),
        d: common_vendor.t(item.artist),
        e: common_vendor.t(item.age || "?"),
        f: common_vendor.t(item.shortStory),
        g: common_vendor.t(item.price),
        h: common_vendor.o(($event) => $options.scanQRCode(item), item.id),
        i: item.id,
        j: common_vendor.o(($event) => $options.goDetail(item), item.id)
      };
    })
  } : {}, {
    i: common_vendor.o((...args) => $options.goToArtisans && $options.goToArtisans(...args)),
    j: common_vendor.f($data.artisanList, (item, k0, i0) => {
      return {
        a: item.avatar,
        b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args), item.id),
        c: common_vendor.t(item.name),
        d: common_vendor.t(item.skill),
        e: common_vendor.t(item.isFollowed ? "已关注" : "+ 关注"),
        f: item.isFollowed ? 1 : "",
        g: common_vendor.o(($event) => $options.toggleFollow(item), item.id),
        h: item.id,
        i: common_vendor.o(($event) => $options.goToArtisan(item.id), item.id)
      };
    }),
    k: common_vendor.o((...args) => $options.goToCommunity && $options.goToCommunity(...args)),
    l: common_vendor.f($data.posts, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.userAvatar || "👤"),
        b: common_vendor.t(item.userName),
        c: common_vendor.t(item.time),
        d: common_vendor.t(item.content),
        e: common_vendor.t(item.isLiked ? "❤️" : "🤍"),
        f: common_vendor.t(item.likes),
        g: common_vendor.o(($event) => $options.likePost(item), item.id),
        h: common_vendor.t(item.comments),
        i: common_vendor.o(($event) => $options.commentPost(item), item.id),
        j: common_vendor.o(($event) => $options.sharePost(item), item.id),
        k: item.id,
        l: common_vendor.o(($event) => $options.goToPost(item.id), item.id)
      };
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
