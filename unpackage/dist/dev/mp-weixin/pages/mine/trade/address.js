"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      listHeight: 0,
      addressList: [],
      popupTitle: "新增地址",
      isEdit: false,
      editId: null,
      formData: {
        name: "",
        phone: "",
        region: [],
        province: "",
        city: "",
        district: "",
        detail: "",
        isDefault: false
      },
      rules: {
        name: {
          rules: [{
            required: true,
            errorMessage: "请输入收货人姓名"
          }]
        },
        phone: {
          rules: [
            {
              required: true,
              errorMessage: "请输入手机号码"
            },
            {
              pattern: /^1[3-9]\d{9}$/,
              errorMessage: "请输入正确的手机号码"
            }
          ]
        },
        region: {
          rules: [{
            required: true,
            errorMessage: "请选择所在地区"
          }]
        },
        detail: {
          rules: [{
            required: true,
            errorMessage: "请输入详细地址"
          }]
        }
      },
      regionData: [],
      deleteItem: null
    };
  },
  onLoad(options) {
    this.getListHeight();
    this.loadAddressList();
    this.initRegionData();
    if (options.selectMode === "true") {
      this.selectMode = true;
    }
  },
  methods: {
    // 获取列表高度
    getListHeight() {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      this.listHeight = systemInfo.windowHeight - 44 - (systemInfo.statusBarHeight || 0);
    },
    // 返回
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 加载地址列表 - 修改为从后端获取
    async loadAddressList() {
      try {
        const userId = common_vendor.index.getStorageSync("userId") || 1;
        common_vendor.index.request({
          url: config.API_BASE_URL + "/address/list",
          method: "GET",
          data: { userId },
          success: (res) => {
            if (res.data && res.data.code === 200) {
              this.addressList = res.data.data || [];
              this.addressList.sort((a, b) => {
                if (a.isDefault)
                  return -1;
                if (b.isDefault)
                  return 1;
                return 0;
              });
            } else {
              const list = common_vendor.index.getStorageSync("addressList") || [];
              this.addressList = list;
            }
          },
          fail: () => {
            const list = common_vendor.index.getStorageSync("addressList") || [];
            this.addressList = list;
          }
        });
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/mine/trade/address.vue:204", "加载地址失败", e);
      }
    },
    //保存地址到后端
    async saveAddressList() {
      common_vendor.index.setStorageSync("addressList", this.addressList);
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/address/save",
        method: "POST",
        data: {
          userId,
          addressList: this.addressList
        }
      });
    },
    // 初始化地区数据 
    initRegionData() {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/region/list",
        method: "GET",
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            this.regionData = res.data.data;
          }
        }
      });
    },
    // 地区选择变化
    onRegionChange(e) {
      if (e.value && e.value.length >= 3) {
        this.formData.province = e.value[0].label;
        this.formData.city = e.value[1].label;
        this.formData.district = e.value[2].label;
      }
    },
    // 默认地址开关变化
    onDefaultChange(e) {
      this.formData.isDefault = e.detail.value;
    },
    // 新增地址
    handleAddAddress() {
      this.popupTitle = "新增地址";
      this.isEdit = false;
      this.editId = null;
      this.formData = {
        name: "",
        phone: "",
        region: [],
        province: "",
        city: "",
        district: "",
        detail: "",
        isDefault: false
      };
      this.$refs.addressPopup.open();
    },
    // 编辑地址
    handleEdit(item) {
      this.popupTitle = "编辑地址";
      this.isEdit = true;
      this.editId = item.id;
      this.formData = {
        name: item.name,
        phone: item.phone,
        region: [item.province, item.city, item.district],
        province: item.province,
        city: item.city,
        district: item.district,
        detail: item.detail,
        isDefault: item.isDefault
      };
      this.$refs.addressPopup.open();
    },
    // 保存地址
    async handleSaveAddress() {
      const valid = await this.$refs.addressForm.validate();
      if (valid !== true)
        return;
      const addressData = {
        id: this.isEdit ? this.editId : Date.now().toString(),
        name: this.formData.name,
        phone: this.formData.phone,
        province: this.formData.province,
        city: this.formData.city,
        district: this.formData.district,
        detail: this.formData.detail,
        isDefault: this.formData.isDefault
      };
      if (this.isEdit) {
        const index = this.addressList.findIndex((item) => item.id === this.editId);
        if (index !== -1) {
          this.addressList[index] = addressData;
        }
      } else {
        this.addressList.push(addressData);
      }
      if (addressData.isDefault) {
        this.addressList.forEach((item) => {
          if (item.id !== addressData.id) {
            item.isDefault = false;
          }
        });
      }
      this.saveAddressList();
      this.loadAddressList();
      this.closePopup();
      common_vendor.index.showToast({
        title: this.isEdit ? "修改成功" : "添加成功",
        icon: "success"
      });
    },
    // 删除地址
    handleDelete(item) {
      this.deleteItem = item;
      this.$refs.deletePopup.open();
    },
    // 确认删除
    confirmDelete() {
      const index = this.addressList.findIndex((item) => item.id === this.deleteItem.id);
      if (index !== -1) {
        this.addressList.splice(index, 1);
        this.saveAddressList();
        this.loadAddressList();
        common_vendor.index.showToast({
          title: "删除成功",
          icon: "success"
        });
      }
      this.deleteItem = null;
    },
    // 选择地址
    selectAddress(item) {
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      if (prevPage && prevPage.$vm) {
        prevPage.$vm.selectAddressCallback(item);
      }
      common_vendor.index.navigateBack();
    },
    // 关闭弹窗
    closePopup() {
      this.$refs.addressPopup.close();
    }
  }
};
if (!Array) {
  const _component_uni_nav_bar = common_vendor.resolveComponent("uni-nav-bar");
  const _component_uni_icons = common_vendor.resolveComponent("uni-icons");
  const _component_uni_easyinput = common_vendor.resolveComponent("uni-easyinput");
  const _component_uni_forms_item = common_vendor.resolveComponent("uni-forms-item");
  const _component_uni_data_picker = common_vendor.resolveComponent("uni-data-picker");
  const _component_uni_forms = common_vendor.resolveComponent("uni-forms");
  const _component_uni_popup = common_vendor.resolveComponent("uni-popup");
  const _component_uni_popup_dialog = common_vendor.resolveComponent("uni-popup-dialog");
  (_component_uni_nav_bar + _component_uni_icons + _component_uni_easyinput + _component_uni_forms_item + _component_uni_data_picker + _component_uni_forms + _component_uni_popup + _component_uni_popup_dialog)();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.handleAddAddress && $options.handleAddAddress(...args)),
    b: common_vendor.o($options.goBack),
    c: common_vendor.p({
      ["left-icon"]: "back",
      title: "收货地址管理",
      fixed: "true",
      ["status-bar"]: "true"
    }),
    d: $data.addressList.length > 0
  }, $data.addressList.length > 0 ? {
    e: common_vendor.f($data.addressList, (item, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name),
        b: common_vendor.t(item.phone),
        c: item.isDefault
      }, item.isDefault ? {} : {}, {
        d: common_vendor.t(item.province),
        e: common_vendor.t(item.city),
        f: common_vendor.t(item.district),
        g: common_vendor.t(item.detail),
        h: "e9aa4b21-1-" + i0,
        i: common_vendor.o(($event) => $options.handleEdit(item), item.id),
        j: "e9aa4b21-2-" + i0,
        k: common_vendor.o(($event) => $options.handleDelete(item), item.id),
        l: item.id,
        m: common_vendor.o(($event) => $options.selectAddress(item), item.id)
      });
    }),
    f: common_vendor.p({
      type: "compose",
      size: "20",
      color: "#999"
    }),
    g: common_vendor.p({
      type: "trash",
      size: "20",
      color: "#999"
    })
  } : common_vendor.e({}, {
    h: common_vendor.o((...args) => $options.handleAddAddress && $options.handleAddAddress(...args))
  }), {
    i: $data.listHeight + "px",
    j: common_vendor.t($data.popupTitle),
    k: common_vendor.o($options.closePopup),
    l: common_vendor.p({
      type: "closeempty",
      size: "24",
      color: "#999"
    }),
    m: common_vendor.o(($event) => $data.formData.name = $event),
    n: common_vendor.p({
      type: "text",
      placeholder: "请输入收货人姓名",
      modelValue: $data.formData.name
    }),
    o: common_vendor.p({
      label: "收货人",
      name: "name",
      required: true
    }),
    p: common_vendor.o(($event) => $data.formData.phone = $event),
    q: common_vendor.p({
      type: "number",
      placeholder: "请输入手机号码",
      maxlength: "11",
      modelValue: $data.formData.phone
    }),
    r: common_vendor.p({
      label: "手机号",
      name: "phone",
      required: true
    }),
    s: common_vendor.o($options.onRegionChange),
    t: common_vendor.o(($event) => $data.formData.region = $event),
    v: common_vendor.p({
      ["popup-title"]: "选择地区",
      localdata: $data.regionData,
      placeholder: "请选择省/市/区",
      modelValue: $data.formData.region
    }),
    w: common_vendor.p({
      label: "所在地区",
      name: "region",
      required: true
    }),
    x: common_vendor.o(($event) => $data.formData.detail = $event),
    y: common_vendor.p({
      type: "textarea",
      placeholder: "请输入详细地址，如街道、门牌号",
      autoHeight: true,
      maxlength: 100,
      modelValue: $data.formData.detail
    }),
    z: common_vendor.p({
      label: "详细地址",
      name: "detail",
      required: true
    }),
    A: $data.formData.isDefault,
    B: common_vendor.o((...args) => $options.onDefaultChange && $options.onDefaultChange(...args)),
    C: common_vendor.p({
      label: "设为默认地址"
    }),
    D: common_vendor.sr("addressForm", "e9aa4b21-5,e9aa4b21-3"),
    E: common_vendor.p({
      modelValue: $data.formData,
      rules: $data.rules
    }),
    F: common_vendor.o((...args) => $options.closePopup && $options.closePopup(...args)),
    G: common_vendor.o((...args) => $options.handleSaveAddress && $options.handleSaveAddress(...args)),
    H: common_vendor.sr("addressPopup", "e9aa4b21-3"),
    I: common_vendor.p({
      type: "bottom",
      ["safe-area"]: false
    }),
    J: common_vendor.o($options.confirmDelete),
    K: common_vendor.p({
      type: "warn",
      cancelText: "取消",
      confirmText: "删除",
      title: "提示",
      content: "确定要删除该收货地址吗？"
    }),
    L: common_vendor.sr("deletePopup", "e9aa4b21-15"),
    M: common_vendor.p({
      type: "dialog"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e9aa4b21"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/address.js.map
