"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      categoryIndex: 0,
      formData: {
        images: [],
        name: "",
        category: "",
        price: "",
        stock: "",
        description: "",
        skill: ""
      },
      categoryList: [
        { value: "papercut", text: "剪纸" },
        { value: "embroidery", text: "刺绣" },
        { value: "lantern", text: "花灯" },
        { value: "dance", text: "舞蹈道具" },
        { value: "other", text: "其他" }
      ]
    };
  },
  methods: {
    // 获取分类显示文本
    getCategoryText(value) {
      const item = this.categoryList.find((c) => c.value === value);
      return item ? item.text : value;
    },
    // 分类选择
    onCategoryChange(e) {
      this.categoryIndex = e.detail.value;
      this.formData.category = this.categoryList[e.detail.value].value;
    },
    // 选择图片
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 6 - this.formData.images.length,
        sizeType: ["compressed"],
        success: (res) => {
          this.formData.images = [...this.formData.images, ...res.tempFilePaths];
        }
      });
    },
    // 删除图片
    deleteImage(index) {
      this.formData.images.splice(index, 1);
    },
    // 提交商品
    submitGoods() {
      if (!this.formData.images.length) {
        return common_vendor.index.showToast({ title: "请上传商品图片", icon: "none" });
      }
      if (!this.formData.name.trim()) {
        return common_vendor.index.showToast({ title: "请输入商品名称", icon: "none" });
      }
      if (!this.formData.category) {
        return common_vendor.index.showToast({ title: "请选择商品类别", icon: "none" });
      }
      if (!this.formData.price.trim()) {
        return common_vendor.index.showToast({ title: "请输入商品价格", icon: "none" });
      }
      if (!this.formData.stock.trim()) {
        return common_vendor.index.showToast({ title: "请输入库存数量", icon: "none" });
      }
      if (!this.formData.description.trim()) {
        return common_vendor.index.showToast({ title: "请输入商品描述", icon: "none" });
      }
      const categoryMap = {
        papercut: "剪纸",
        embroidery: "刺绣",
        lantern: "花灯",
        dance: "舞蹈道具",
        other: "其他"
      };
      const userInfo = common_vendor.index.getStorageSync("userInfo") || { nickname: "非遗爱好者", id: 1 };
      const userId = userInfo.id || common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.showLoading({ title: "发布中..." });
      const goodsData = {
        userId,
        name: this.formData.name,
        category: categoryMap[this.formData.category],
        price: parseFloat(this.formData.price),
        stock: parseInt(this.formData.stock),
        description: this.formData.description,
        skill: this.formData.skill,
        images: this.formData.images,
        image: this.formData.images[0],
        artist: userInfo.nickname,
        artistTitle: "非遗手艺人"
      };
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/publish",
        method: "POST",
        data: goodsData,
        timeout: 1e4,
        success: (res) => {
          var _a, _b;
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200) {
            common_vendor.index.showToast({ title: "发布成功", icon: "success" });
            const newGoods = {
              id: ((_a = res.data.data) == null ? void 0 : _a.id) || Date.now(),
              ...goodsData,
              status: "on_sale",
              statusText: "销售中",
              createTime: (/* @__PURE__ */ new Date()).toLocaleString()
            };
            let myGoods = common_vendor.index.getStorageSync("myGoods") || [];
            myGoods.unshift(newGoods);
            common_vendor.index.setStorageSync("myGoods", myGoods);
            setTimeout(() => {
              common_vendor.index.navigateBack();
            }, 1500);
          } else {
            common_vendor.index.showToast({ title: ((_b = res.data) == null ? void 0 : _b.message) || "发布失败", icon: "none" });
            this.saveToLocal(categoryMap, userInfo);
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          common_vendor.index.__f__("log", "at pages/mine/trade/publishGoods.vue:204", "请求后端失败，保存到本地", err);
          common_vendor.index.showToast({ title: "已保存到本地", icon: "success" });
          this.saveToLocal(categoryMap, userInfo);
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      });
    },
    saveToLocal(categoryMap, userInfo) {
      const newGoods = {
        id: Date.now(),
        name: this.formData.name,
        category: categoryMap[this.formData.category],
        categoryValue: this.formData.category,
        price: this.formData.price,
        stock: this.formData.stock,
        description: this.formData.description,
        skill: this.formData.skill,
        images: this.formData.images,
        image: this.formData.images[0],
        artist: userInfo.nickname,
        artistTitle: "非遗手艺人",
        isUserGoods: true,
        status: "on_sale",
        statusText: "销售中",
        createTime: (/* @__PURE__ */ new Date()).toLocaleString()
      };
      let myGoods = common_vendor.index.getStorageSync("myGoods") || [];
      myGoods.unshift(newGoods);
      common_vendor.index.setStorageSync("myGoods", myGoods);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.formData.images, (img, index, i0) => {
      return {
        a: img,
        b: common_vendor.o(($event) => $options.deleteImage(index), index),
        c: index
      };
    }),
    b: $data.formData.images.length < 6
  }, $data.formData.images.length < 6 ? {
    c: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args))
  } : {}, {
    d: $data.formData.name,
    e: common_vendor.o(($event) => $data.formData.name = $event.detail.value),
    f: common_vendor.t($data.formData.category ? $options.getCategoryText($data.formData.category) : "请选择商品类别"),
    g: $data.categoryIndex,
    h: $data.categoryList,
    i: common_vendor.o((...args) => $options.onCategoryChange && $options.onCategoryChange(...args)),
    j: $data.formData.price,
    k: common_vendor.o(($event) => $data.formData.price = $event.detail.value),
    l: $data.formData.stock,
    m: common_vendor.o(($event) => $data.formData.stock = $event.detail.value),
    n: $data.formData.description,
    o: common_vendor.o(($event) => $data.formData.description = $event.detail.value),
    p: $data.formData.skill,
    q: common_vendor.o(($event) => $data.formData.skill = $event.detail.value),
    r: common_vendor.o((...args) => $options.submitGoods && $options.submitGoods(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-47065455"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/publishGoods.js.map
