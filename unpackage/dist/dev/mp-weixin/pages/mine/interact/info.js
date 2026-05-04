"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      userId: "",
      formData: {
        avatar: "",
        avatarText: "遗",
        nickname: "",
        phone: "",
        gender: "",
        birthday: "",
        region: [],
        regionDisplay: "",
        bio: ""
      },
      userInfo: {
        registerTime: "",
        level: "Lv.1 · 非遗爱好者"
      },
      genderList: ["保密", "男", "女"],
      genderIndex: 0,
      today: ""
    };
  },
  onLoad() {
    this.today = this.getTodayDate();
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
    this.loadUserInfo();
  },
  methods: {
    getTodayDate() {
      const date = /* @__PURE__ */ new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },
    formatTime(time) {
      if (!time)
        return "--";
      try {
        const date = new Date(time);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hour = String(date.getHours()).padStart(2, "0");
        const minute = String(date.getMinutes()).padStart(2, "0");
        return `${year}-${month}-${day} ${hour}:${minute}`;
      } catch (e) {
        return time;
      }
    },
    loadUserInfo() {
      const storedInfo = common_vendor.index.getStorageSync("userInfo");
      if (storedInfo) {
        this.userInfo = { ...this.userInfo, ...storedInfo };
        this.formData = {
          avatar: storedInfo.avatarUrl || storedInfo.avatar || "",
          avatarText: storedInfo.avatarText || (storedInfo.nickname ? storedInfo.nickname.charAt(0) : "遗"),
          nickname: storedInfo.nickname || "",
          phone: storedInfo.phone || "",
          gender: storedInfo.gender || "",
          birthday: storedInfo.birthday || "",
          region: storedInfo.region || [],
          regionDisplay: storedInfo.regionDisplay || "",
          bio: storedInfo.bio || ""
        };
        if (this.formData.gender) {
          const index = this.genderList.findIndex((g) => g === this.formData.gender);
          if (index !== -1)
            this.genderIndex = index;
        }
      }
      common_vendor.index.request({
        url: config.API_BASE_URL + "/user/info?userId=" + this.userId,
        method: "GET",
        timeout: 5e3,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const data = res.data.data;
            this.userInfo.registerTime = data.registerTime || this.userInfo.registerTime;
            this.formData.nickname = data.nickname || this.formData.nickname;
            this.formData.phone = data.phone || this.formData.phone;
          }
        },
        fail: (err) => {
          common_vendor.index.__f__("log", "at pages/mine/interact/info.vue:222", "获取用户信息失败", err);
        }
      });
    },
    changeAvatar() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          common_vendor.index.showLoading({ title: "上传中..." });
          this.formData.avatar = tempFilePath;
          this.formData.avatarText = "";
          common_vendor.index.uploadFile({
            url: config.API_BASE_URL + "/user/avatar?userId=" + this.userId,
            filePath: tempFilePath,
            name: "avatar",
            success: (uploadRes) => {
              common_vendor.index.hideLoading();
              try {
                const data = JSON.parse(uploadRes.data);
                if (data.code === 200 && data.data && data.data.url) {
                  this.formData.avatar = data.data.url;
                }
              } catch (e) {
                common_vendor.index.__f__("log", "at pages/mine/interact/info.vue:251", "解析响应失败", e);
              }
              common_vendor.index.showToast({ title: "头像已更换", icon: "success" });
            },
            fail: () => {
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({ title: "头像已更换", icon: "success" });
            }
          });
        }
      });
    },
    onGenderChange(e) {
      this.genderIndex = e.detail.value;
      this.formData.gender = this.genderList[this.genderIndex];
    },
    onBirthdayChange(e) {
      this.formData.birthday = e.detail.value;
    },
    onRegionChange(e) {
      const region = e.detail.value;
      this.formData.region = region;
      this.formData.regionDisplay = region.join(" ");
    },
    saveInfo() {
      if (!this.formData.nickname || !this.formData.nickname.trim()) {
        common_vendor.index.showToast({ title: "请输入昵称", icon: "none" });
        return;
      }
      if (this.formData.phone && !/^1[3-9]\d{9}$/.test(this.formData.phone)) {
        common_vendor.index.showToast({ title: "请输入正确的手机号", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "保存中..." });
      const newUserInfo = {
        nickname: this.formData.nickname,
        phone: this.formData.phone,
        avatarUrl: this.formData.avatar,
        avatarText: this.formData.avatarText || (this.formData.nickname ? this.formData.nickname.charAt(0) : "遗"),
        gender: this.formData.gender,
        birthday: this.formData.birthday,
        region: this.formData.region,
        regionDisplay: this.formData.regionDisplay,
        bio: this.formData.bio,
        registerTime: this.userInfo.registerTime,
        level: this.userInfo.level
      };
      common_vendor.index.setStorageSync("userInfo", newUserInfo);
      common_vendor.index.$emit("updateUserInfo", {
        nickname: this.formData.nickname,
        phone: this.formData.phone,
        avatar: this.formData.avatar,
        avatarText: this.formData.avatarText || (this.formData.nickname ? this.formData.nickname.charAt(0) : "遗")
      });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/user/update?userId=" + this.userId,
        method: "PUT",
        data: {
          nickname: this.formData.nickname,
          phone: this.formData.phone,
          gender: this.formData.gender,
          birthday: this.formData.birthday,
          bio: this.formData.bio,
          avatar: this.formData.avatar
        },
        header: {
          "Content-Type": "application/json"
        },
        complete: () => {
          common_vendor.index.hideLoading();
          common_vendor.index.showToast({ title: "保存成功", icon: "success" });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      });
    },
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
if (!Array) {
  const _component_uni_nav_bar = common_vendor.resolveComponent("uni-nav-bar");
  _component_uni_nav_bar();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a;
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.saveInfo && $options.saveInfo(...args)),
    b: common_vendor.o($options.goBack),
    c: common_vendor.p({
      ["left-icon"]: "back",
      title: "个人资料",
      fixed: "true",
      ["status-bar"]: "true"
    }),
    d: $data.formData.avatar
  }, $data.formData.avatar ? {
    e: $data.formData.avatar
  } : {
    f: common_vendor.t($data.formData.avatarText || ($data.formData.nickname ? $data.formData.nickname.charAt(0) : "遗"))
  }, {
    g: common_vendor.o((...args) => $options.changeAvatar && $options.changeAvatar(...args)),
    h: $data.formData.nickname,
    i: common_vendor.o(($event) => $data.formData.nickname = $event.detail.value),
    j: $data.formData.phone,
    k: common_vendor.o(($event) => $data.formData.phone = $event.detail.value),
    l: common_vendor.t($data.formData.gender || "请选择"),
    m: !$data.formData.gender ? 1 : "",
    n: $data.genderIndex,
    o: $data.genderList,
    p: common_vendor.o((...args) => $options.onGenderChange && $options.onGenderChange(...args)),
    q: common_vendor.t($data.formData.birthday || "请选择"),
    r: !$data.formData.birthday ? 1 : "",
    s: $data.formData.birthday,
    t: $data.today,
    v: common_vendor.o((...args) => $options.onBirthdayChange && $options.onBirthdayChange(...args)),
    w: common_vendor.t($data.formData.regionDisplay || "请选择"),
    x: !$data.formData.regionDisplay ? 1 : "",
    y: $data.formData.region,
    z: common_vendor.o((...args) => $options.onRegionChange && $options.onRegionChange(...args)),
    A: $data.formData.bio,
    B: common_vendor.o(($event) => $data.formData.bio = $event.detail.value),
    C: common_vendor.t(((_a = $data.formData.bio) == null ? void 0 : _a.length) || 0),
    D: common_vendor.t($options.formatTime($data.userInfo.registerTime)),
    E: common_vendor.t($data.userId),
    F: common_vendor.t($data.userInfo.level || "Lv.1")
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e078696a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/interact/info.js.map
