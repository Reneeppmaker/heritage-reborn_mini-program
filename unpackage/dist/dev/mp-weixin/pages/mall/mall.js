"use strict";
const common_vendor = require("../../common/vendor.js");
const config = require("../../config.js");
const _sfc_main = {
  data() {
    return {
      searchKeyword: "",
      currentCategory: "all",
      loading: false,
      fullGoodsList: [],
      categories: [
        { name: "全部", value: "all" },
        { name: "剪纸", value: "papercut" },
        { name: "瑶族刺绣", value: "embroidery" },
        { name: "花灯", value: "lantern" },
        { name: "其他", value: "other" }
      ]
    };
  },
  computed: {
    displayList() {
      if (this.currentCategory === "all") {
        return this.fullGoodsList;
      }
      if (this.currentCategory === "other") {
        return this.fullGoodsList.filter(
          (item) => item.category !== "剪纸" && item.category !== "刺绣" && item.category !== "花灯"
        );
      }
      const categoryMap = {
        "papercut": "剪纸",
        "embroidery": "刺绣",
        "lantern": "花灯"
      };
      const categoryName = categoryMap[this.currentCategory];
      return this.fullGoodsList.filter((item) => item.category === categoryName);
    }
  },
  onLoad() {
    this.loadGoodsList();
  },
  onShow() {
    this.loadGoodsList();
  },
  onPullDownRefresh() {
    this.loadGoodsList();
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
    }, 1e3);
  },
  methods: {
    loadGoodsList() {
      this.loading = true;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/list",
        method: "GET",
        timeout: 5e3,
        success: (res) => {
          this.loading = false;
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            this.fullGoodsList = res.data.data.map((item) => ({
              id: item.id,
              name: item.name,
              category: item.category,
              artist: item.artist || "非遗匠人",
              age: 60,
              price: item.price,
              image: (item.image || "").replace("/static", "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static"),
              hasStory: true,
              storyBrief: item.description || item.name + "，感受非遗文化的魅力"
            }));
          } else {
            this.loadLocalGoods();
          }
        },
        fail: (err) => {
          this.loading = false;
          common_vendor.index.__f__("log", "at pages/mall/mall.vue:139", "请求后端失败，使用本地数据", err);
          this.loadLocalGoods();
          common_vendor.index.showToast({ title: "使用本地数据", icon: "none" });
        }
      });
    },
    loadLocalGoods() {
      this.fullGoodsList = [
        {
          id: 1,
          name: "松鹤延年",
          category: "剪纸",
          price: "299",
          artist: "李慧珍",
          age: 72,
          hasStory: true,
          storyBrief: "72岁李阿姨·50年剪纸人生",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png"
        },
        {
          id: 2,
          name: "瑶族盘王印",
          category: "刺绣",
          price: "399",
          artist: "盘秀英",
          age: 65,
          hasStory: true,
          storyBrief: "瑶族传统刺绣纹样",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png"
        },
        {
          id: 3,
          name: "双凤朝阳花灯",
          category: "花灯",
          price: "159",
          artist: "陈光明",
          age: 68,
          hasStory: true,
          storyBrief: "传统花灯技艺",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png"
        },
        {
          id: 4,
          name: "福字剪纸",
          category: "剪纸",
          price: "99",
          artist: "李慧珍",
          age: 72,
          hasStory: true,
          storyBrief: "传统福字剪纸",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/fuzi.png"
        },
        {
          id: 5,
          name: "瑶族长鼓舞",
          category: "刺绣",
          price: "259",
          artist: "盘秀英",
          age: 65,
          hasStory: true,
          storyBrief: "瑶族长鼓舞主题刺绣",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png"
        },
        {
          id: 6,
          name: "莲花灯笼",
          category: "花灯",
          price: "89",
          artist: "陈光明",
          age: 68,
          hasStory: true,
          storyBrief: "莲花造型灯笼",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/lianhua.png"
        }
      ];
    },
    onSearch() {
      const keyword = this.searchKeyword.trim();
      if (!keyword) {
        common_vendor.index.showToast({ title: "请输入搜索内容", icon: "none" });
        return;
      }
      const kw = keyword.toLowerCase();
      const localResults = this.fullGoodsList.filter(
        (item) => item.name.toLowerCase().includes(kw) || item.artist.toLowerCase().includes(kw)
      );
      this.fullGoodsList = localResults;
      if (this.fullGoodsList.length === 0) {
        common_vendor.index.showToast({ title: "未找到相关商品", icon: "none" });
      } else {
        common_vendor.index.showToast({ title: `找到${this.fullGoodsList.length}个商品`, icon: "success" });
      }
    },
    switchCategory(category) {
      this.currentCategory = category;
    },
    goDetail(item) {
      common_vendor.index.navigateTo({ url: `/pages/detail/detail?id=${item.id}&name=${item.name}` });
    },
    addToCart(item) {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/cart/add",
        method: "POST",
        data: { userId, goodsId: item.id, quantity: 1 },
        success: () => {
          common_vendor.index.showToast({ title: `已添加${item.name}至购物车`, icon: "success" });
        },
        fail: () => {
          common_vendor.index.showToast({ title: `已添加${item.name}至购物车`, icon: "success" });
        }
      });
    },
    buyNow(item) {
      common_vendor.index.navigateTo({ url: `/pages/order/confirm?goodsId=${item.id}` });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.onSearch && $options.onSearch(...args)),
    b: $data.searchKeyword,
    c: common_vendor.o(($event) => $data.searchKeyword = $event.detail.value),
    d: common_vendor.f($data.categories, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.name),
        b: $data.currentCategory === item.value ? 1 : "",
        c: item.value,
        d: common_vendor.o(($event) => $options.switchCategory(item.value), item.value)
      };
    }),
    e: $options.displayList.length > 0
  }, $options.displayList.length > 0 ? {
    f: common_vendor.f($options.displayList, (item, k0, i0) => {
      return common_vendor.e({
        a: item.image || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/default-goods.png",
        b: item.hasStory
      }, item.hasStory ? {} : {}, {
        c: common_vendor.t(item.name),
        d: common_vendor.t(item.artist),
        e: common_vendor.t(item.age || "?"),
        f: common_vendor.t(item.storyBrief),
        g: common_vendor.t(item.price),
        h: common_vendor.o(($event) => $options.addToCart(item), item.id),
        i: common_vendor.o(($event) => $options.buyNow(item), item.id),
        j: item.id,
        k: common_vendor.o(($event) => $options.goDetail(item), item.id)
      });
    })
  } : $data.loading ? {} : {}, {
    g: $data.loading
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-6808f5eb"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/mall/mall.js.map
