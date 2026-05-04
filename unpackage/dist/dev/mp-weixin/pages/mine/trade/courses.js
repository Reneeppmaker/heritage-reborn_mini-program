"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      overallProgress: 0,
      courses: []
    };
  },
  onShow() {
    this.loadCourses();
  },
  methods: {
    // 加载课程列表
    loadCourses() {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/course/myList",
        method: "GET",
        data: { userId },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            this.courses = res.data.data.map((item) => ({
              id: item.id,
              name: item.name,
              artist: item.artist || "非遗传承人",
              progress: item.progress || 0,
              image: item.image || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png"
            }));
            this.calculateAndSaveStats();
          } else {
            this.loadLocalCourses();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          common_vendor.index.__f__("log", "at pages/mine/trade/courses.vue:76", "请求后端失败，使用本地数据", err);
          this.loadLocalCourses();
        }
      });
    },
    // 本地备用数据
    loadLocalCourses() {
      const savedCourses = common_vendor.index.getStorageSync("myCourses");
      if (savedCourses && savedCourses.length) {
        this.courses = savedCourses;
      } else {
        this.courses = [
          { id: 1, name: "剪纸艺术入门", artist: "李慧珍", progress: 60, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png" },
          { id: 2, name: "瑶族刺绣基础技法", artist: "盘秀英", progress: 30, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png" },
          { id: 3, name: "传统花灯制作", artist: "陈光明", progress: 100, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png" }
        ];
      }
      this.calculateAndSaveStats();
    },
    // 计算并保存统计数据
    calculateAndSaveStats() {
      let totalProgress = 0;
      this.courses.forEach((course) => {
        totalProgress += course.progress || 0;
      });
      this.overallProgress = this.courses.length > 0 ? Math.round(totalProgress / this.courses.length) : 0;
      const learningDays = this.courses.length * 5 + 30;
      common_vendor.index.setStorageSync("myCourses", this.courses);
      const stats = common_vendor.index.getStorageSync("userStats") || {};
      stats.learningDays = learningDays;
      common_vendor.index.setStorageSync("userStats", stats);
      common_vendor.index.$emit("updateLearningProgress", {
        progress: this.overallProgress,
        days: learningDays
      });
      common_vendor.index.__f__("log", "at pages/mine/trade/courses.vue:118", "学习进度更新:", this.overallProgress + "%", "学习天数:", learningDays);
    },
    // 更新单个课程进度（模拟学习）
    updateProgress(course) {
      let newProgress = course.progress + 10;
      if (newProgress > 100)
        newProgress = 100;
      course.progress = newProgress;
      common_vendor.index.setStorageSync("myCourses", this.courses);
      this.calculateAndSaveStats();
      common_vendor.index.$emit("refreshUserStats");
      common_vendor.index.showToast({
        title: `学习进度 ${newProgress}%`,
        icon: "success"
      });
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/course/updateProgress",
        method: "POST",
        data: {
          userId,
          courseId: course.id,
          progress: newProgress
        }
      });
    },
    goCourseDetail(course) {
      common_vendor.index.navigateTo({ url: `/pages/mine/trade/courseDetail?id=${course.id}` });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.overallProgress + "%",
    b: common_vendor.t($data.overallProgress),
    c: common_vendor.f($data.courses, (course, k0, i0) => {
      return common_vendor.e({
        a: course.image,
        b: common_vendor.t(course.name),
        c: common_vendor.t(course.artist),
        d: course.progress + "%",
        e: common_vendor.t(course.progress),
        f: course.progress < 100
      }, course.progress < 100 ? {} : {}, {
        g: course.id,
        h: common_vendor.o(($event) => $options.goCourseDetail(course), course.id)
      });
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c8e13332"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/courses.js.map
