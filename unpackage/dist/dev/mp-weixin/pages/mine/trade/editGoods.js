"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      editGoodsId: null,
      formData: {
        images: [],
        name: "",
        category: "",
        price: "",
        stock: "",
        status: "on_sale",
        description: "",
        skill: "",
        year: ""
      },
      categoryList: [
        { value: "papercut", text: "剪纸" },
        { value: "embroidery", text: "刺绣" },
        { value: "lantern", text: "花灯" },
        { value: "dance", text: "舞蹈道具" },
        { value: "other", text: "其他" }
      ],
      statusList: [
        { value: "on_sale", text: "销售中" },
        { value: "off_sale", text: "已下架" }
      ],
      rules: {
        images: { rules: [{ required: true, errorMessage: "请上传商品图片" }] },
        name: { rules: [{ required: true, errorMessage: "请输入商品名称" }] },
        category: { rules: [{ required: true, errorMessage: "请选择商品类别" }] },
        price: { rules: [{ required: true, errorMessage: "请输入商品价格" }] },
        stock: { rules: [{ required: true, errorMessage: "请输入库存数量" }] },
        description: { rules: [{ required: true, errorMessage: "请输入商品描述" }] }
      }
    };
  },
  onLoad(options) {
    if (options.id) {
      this.editGoodsId = options.id;
      this.loadGoodsInfo();
    }
  },
  methods: {
    loadGoodsInfo() {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/detail",
        method: "GET",
        data: { id: this.editGoodsId, userId },
        timeout: 5e3,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const goods = res.data.data;
            const categoryReverseMap = {
              "剪纸": "papercut",
              "刺绣": "embroidery",
              "花灯": "lantern",
              "舞蹈道具": "dance",
              "其他": "other"
            };
            this.formData = {
              images: goods.images || [goods.image],
              name: goods.name,
              category: categoryReverseMap[goods.category] || "other",
              price: goods.price,
              stock: goods.stock || "",
              status: goods.status || "on_sale",
              description: goods.description,
              skill: goods.skill || "",
              year: goods.year || ""
            };
          } else {
            this.loadGoodsFromLocal();
          }
        },
        fail: () => {
          this.loadGoodsFromLocal();
        }
      });
    },
    // 从本地加载（备用）
    loadGoodsFromLocal() {
      const myGoods = common_vendor.index.getStorageSync("myGoods") || [];
      const goods = myGoods.find((item) => item.id == this.editGoodsId);
      if (goods) {
        const categoryReverseMap = {
          "剪纸": "papercut",
          "刺绣": "embroidery",
          "花灯": "lantern",
          "舞蹈道具": "dance",
          "其他": "other"
        };
        this.formData = {
          images: goods.images || [goods.image],
          name: goods.name,
          category: categoryReverseMap[goods.category] || "other",
          price: goods.price,
          stock: goods.stock || "",
          status: goods.status || "on_sale",
          description: goods.description,
          skill: goods.skill || "",
          year: goods.year || ""
        };
      }
    },
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 6 - this.formData.images.length,
        sizeType: ["compressed"],
        success: (res) => {
          this.formData.images = [...this.formData.images, ...res.tempFilePaths];
        }
      });
    },
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 6 - this.formData.images.length,
        sizeType: ["compressed"],
        success: (res) => {
          this.formData.images = [...this.formData.images, ...res.tempFilePaths];
        }
      });
    },
    deleteImage(index) {
      this.formData.images.splice(index, 1);
    },
    async submitGoods() {
      const valid = await this.$refs.form.validate();
      if (!valid)
        return;
      const categoryMap = {
        papercut: "剪纸",
        embroidery: "刺绣",
        lantern: "花灯",
        dance: "舞蹈道具",
        other: "其他"
      };
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.showLoading({ title: "保存中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/update",
        method: "POST",
        data: {
          id: this.editGoodsId,
          userId,
          name: this.formData.name,
          category: categoryMap[this.formData.category],
          price: this.formData.price,
          stock: this.formData.stock,
          status: this.formData.status,
          description: this.formData.description,
          skill: this.formData.skill,
          year: this.formData.year,
          images: this.formData.images,
          image: this.formData.images[0]
        },
        timeout: 1e4,
        success: (res) => {
          var _a;
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200) {
            this.saveToLocal(categoryMap);
            common_vendor.index.showToast({ title: "保存成功", icon: "success" });
            setTimeout(() => {
              common_vendor.index.navigateBack();
            }, 1500);
          } else {
            this.saveToLocal(categoryMap);
            common_vendor.index.showToast({ title: ((_a = res.data) == null ? void 0 : _a.message) || "保存成功（本地）", icon: "success" });
            setTimeout(() => {
              common_vendor.index.navigateBack();
            }, 1500);
          }
        },
        fail: () => {
          common_vendor.index.hideLoading();
          this.saveToLocal(categoryMap);
          common_vendor.index.showToast({ title: "保存成功", icon: "success" });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      });
    },
    // 保存到本地存储
    saveToLocal(categoryMap) {
      let myGoods = common_vendor.index.getStorageSync("myGoods") || [];
      const index = myGoods.findIndex((item) => item.id == this.editGoodsId);
      if (index !== -1) {
        myGoods[index] = {
          ...myGoods[index],
          name: this.formData.name,
          category: categoryMap[this.formData.category],
          price: this.formData.price,
          stock: this.formData.stock,
          status: this.formData.status,
          description: this.formData.description,
          skill: this.formData.skill,
          year: this.formData.year,
          images: this.formData.images,
          image: this.formData.images[0],
          statusText: this.formData.status === "on_sale" ? "销售中" : "已下架",
          shortStory: this.formData.description.substring(0, 50)
        };
        common_vendor.index.setStorageSync("myGoods", myGoods);
      }
    },
    deleteGoods() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要删除该商品吗？删除后不可恢复",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "删除中..." });
            const userId = common_vendor.index.getStorageSync("userId") || 1;
            common_vendor.index.request({
              url: config.API_BASE_URL + "/goods/delete",
              method: "POST",
              data: { id: this.editGoodsId, userId },
              timeout: 5e3,
              success: (res2) => {
                common_vendor.index.hideLoading();
                this.deleteFromLocal();
                if (res2.data && res2.data.code === 200) {
                  common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                } else {
                  common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                }
                setTimeout(() => {
                  common_vendor.index.navigateBack();
                }, 1500);
              },
              fail: () => {
                common_vendor.index.hideLoading();
                this.deleteFromLocal();
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                setTimeout(() => {
                  common_vendor.index.navigateBack();
                }, 1500);
              }
            });
          }
        }
      });
    },
    // 从本地删除
    deleteFromLocal() {
      let myGoods = common_vendor.index.getStorageSync("myGoods") || [];
      myGoods = myGoods.filter((item) => item.id != this.editGoodsId);
      common_vendor.index.setStorageSync("myGoods", myGoods);
    },
    deleteGoods() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要删除该商品吗？删除后不可恢复",
        success: (res) => {
          if (res.confirm) {
            let myGoods = common_vendor.index.getStorageSync("myGoods") || [];
            myGoods = myGoods.filter((item) => item.id != this.editGoodsId);
            common_vendor.index.setStorageSync("myGoods", myGoods);
            common_vendor.index.showToast({ title: "删除成功", icon: "success" });
            setTimeout(() => {
              common_vendor.index.navigateBack();
            }, 1500);
          }
        }
      });
    }
  }
};
if (!Array) {
  const _component_uni_forms_item = common_vendor.resolveComponent("uni-forms-item");
  const _component_uni_easyinput = common_vendor.resolveComponent("uni-easyinput");
  const _component_uni_data_select = common_vendor.resolveComponent("uni-data-select");
  const _component_uni_datetime_picker = common_vendor.resolveComponent("uni-datetime-picker");
  const _component_uni_forms = common_vendor.resolveComponent("uni-forms");
  (_component_uni_forms_item + _component_uni_easyinput + _component_uni_data_select + _component_uni_datetime_picker + _component_uni_forms)();
}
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
    d: common_vendor.p({
      label: "商品图片",
      name: "images",
      required: true
    }),
    e: common_vendor.o(($event) => $data.formData.name = $event),
    f: common_vendor.p({
      type: "text",
      placeholder: "请输入商品名称",
      modelValue: $data.formData.name
    }),
    g: common_vendor.p({
      label: "商品名称",
      name: "name",
      required: true
    }),
    h: common_vendor.o(($event) => $data.formData.category = $event),
    i: common_vendor.p({
      localdata: $data.categoryList,
      placeholder: "请选择商品类别",
      modelValue: $data.formData.category
    }),
    j: common_vendor.p({
      label: "商品类别",
      name: "category",
      required: true
    }),
    k: common_vendor.o(($event) => $data.formData.price = $event),
    l: common_vendor.p({
      type: "digit",
      placeholder: "请输入价格",
      modelValue: $data.formData.price
    }),
    m: common_vendor.p({
      label: "商品价格",
      name: "price",
      required: true
    }),
    n: common_vendor.o(($event) => $data.formData.stock = $event),
    o: common_vendor.p({
      type: "number",
      placeholder: "请输入库存数量",
      modelValue: $data.formData.stock
    }),
    p: common_vendor.p({
      label: "库存数量",
      name: "stock",
      required: true
    }),
    q: common_vendor.o(($event) => $data.formData.status = $event),
    r: common_vendor.p({
      localdata: $data.statusList,
      modelValue: $data.formData.status
    }),
    s: common_vendor.p({
      label: "商品状态",
      name: "status"
    }),
    t: common_vendor.o(($event) => $data.formData.description = $event),
    v: common_vendor.p({
      type: "textarea",
      placeholder: "请详细描述您的商品",
      autoHeight: true,
      maxlength: 500,
      modelValue: $data.formData.description
    }),
    w: common_vendor.p({
      label: "商品描述",
      name: "description",
      required: true
    }),
    x: common_vendor.o(($event) => $data.formData.skill = $event),
    y: common_vendor.p({
      type: "text",
      placeholder: "如：剪纸、刺绣等",
      modelValue: $data.formData.skill
    }),
    z: common_vendor.p({
      label: "非遗技艺",
      name: "skill"
    }),
    A: common_vendor.o(($event) => $data.formData.year = $event),
    B: common_vendor.p({
      type: "date",
      placeholder: "请选择制作年份",
      modelValue: $data.formData.year
    }),
    C: common_vendor.p({
      label: "制作年份",
      name: "year"
    }),
    D: common_vendor.sr("form", "05c1b484-0"),
    E: common_vendor.p({
      modelValue: $data.formData,
      rules: $data.rules
    }),
    F: common_vendor.o((...args) => $options.deleteGoods && $options.deleteGoods(...args)),
    G: common_vendor.o((...args) => $options.submitGoods && $options.submitGoods(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-05c1b484"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/editGoods.js.map
