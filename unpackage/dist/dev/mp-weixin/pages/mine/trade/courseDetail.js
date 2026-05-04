"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      courseId: "",
      isCollected: false,
      hasPurchased: false,
      courseCover: "",
      courseInfo: {
        id: "",
        name: "",
        artist: "",
        cover: "",
        episodes: 0,
        students: 0,
        rating: 0,
        price: 0,
        description: "",
        chapters: [],
        teacher: {
          name: "",
          title: "",
          avatar: "",
          desc: ""
        },
        reviews: []
      }
    };
  },
  onLoad(options) {
    if (options.id) {
      this.courseId = options.id;
      this.loadCourseDetail();
    }
  },
  methods: {
    // 图片加载失败时的处理
    onImageError() {
      common_vendor.index.__f__("log", "at pages/mine/trade/courseDetail.vue:155", "图片加载失败，使用默认图片");
      this.courseCover = "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png";
    },
    // 根据课程名称获取封面图片（核心方法）
    getCourseCoverByCourseName(courseName) {
      if (!courseName)
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png";
      if (courseName.includes("花灯进阶") || courseName.includes("花灯制作进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg";
      }
      if (courseName.includes("剪纸鉴赏") || courseName.includes("剪纸艺术鉴赏")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg";
      }
      if (courseName.includes("瑶族讲座") || courseName.includes("瑶族文化讲座")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg";
      }
      if (courseName.includes("剪纸艺术入门")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png";
      }
      if (courseName.includes("瑶族刺绣基础")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png";
      }
      if (courseName.includes("传统花灯制作") && !courseName.includes("进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png";
      }
      if (courseName.includes("剪纸进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png";
      }
      if (courseName.includes("瑶族刺绣进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png";
      }
      return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png";
    },
    getTeacherAvatar() {
      if (this.courseInfo.teacher && this.courseInfo.teacher.avatar) {
        return this.courseInfo.teacher.avatar;
      }
      if (this.courseInfo.artist === "李慧珍")
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png";
      if (this.courseInfo.artist === "盘秀英")
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg";
      if (this.courseInfo.artist === "陈光明")
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg";
      return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png";
    },
    // 加载课程详情
    loadCourseDetail() {
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/course/detail/" + this.courseId,
        method: "GET",
        timeout: 8e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            const courseData = res.data.data;
            this.courseInfo = courseData;
            this.courseCover = this.getCourseCoverByCourseName(courseData.name);
            this.checkPurchaseStatus();
          } else {
            this.loadMockCourse();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          common_vendor.index.__f__("log", "at pages/mine/trade/courseDetail.vue:228", "请求后端失败，使用模拟数据", err);
          this.loadMockCourse();
        }
      });
    },
    // 检查购买状态
    checkPurchaseStatus() {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      if (this.courseInfo.price === 0) {
        this.hasPurchased = true;
        return;
      }
      common_vendor.index.request({
        url: config.API_BASE_URL + "/course/checkPurchased",
        method: "GET",
        data: { userId, courseId: this.courseId },
        success: (res) => {
          if (res.data && res.data.code === 200) {
            this.hasPurchased = res.data.data === true;
          }
        },
        fail: () => {
          this.hasPurchased = false;
        }
      });
    },
    // 使用模拟数据
    loadMockCourse() {
      const coursesList = this.getMockCourses();
      const course = coursesList.find((item) => item.id == this.courseId);
      if (course) {
        this.courseInfo = course;
        this.courseCover = this.getCourseCoverByCourseName(course.name);
        this.hasPurchased = course.price === 0;
      } else {
        common_vendor.index.showToast({ title: "课程不存在", icon: "none" });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      }
    },
    // 模拟课程数据（8门课程完整数据）
    getMockCourses() {
      return [
        {
          id: 1,
          name: "剪纸艺术入门",
          artist: "李慧珍",
          cover: "",
          episodes: 12,
          students: 2345,
          rating: 4.8,
          price: 99,
          description: "剪纸是中国传统民间艺术之一，本课程将从基础工具认识开始，逐步教授剪纸的基本技法和创作思路。无论你是零基础还是有一定基础的爱好者，都能在本课程中找到适合自己的内容。",
          chapters: [
            {
              name: "第一章：剪纸基础知识",
              duration: "45分钟",
              expanded: true,
              lessons: [
                { name: "剪纸工具介绍", duration: "10分钟", isFree: true },
                { name: "纸张的选择与处理", duration: "15分钟", isFree: false },
                { name: "基本刀法练习", duration: "20分钟", isFree: false }
              ]
            },
            {
              name: "第二章：基础剪纸技法",
              duration: "60分钟",
              expanded: false,
              lessons: [
                { name: "对称剪纸技法", duration: "20分钟", isFree: false },
                { name: "连续剪纸技法", duration: "20分钟", isFree: false },
                { name: "团花剪纸技法", duration: "20分钟", isFree: false }
              ]
            },
            {
              name: "第三章：传统纹样实践",
              duration: "90分钟",
              expanded: false,
              lessons: [
                { name: "福字剪纸", duration: "30分钟", isFree: false },
                { name: "喜字剪纸", duration: "30分钟", isFree: false },
                { name: "生肖剪纸", duration: "30分钟", isFree: false }
              ]
            }
          ],
          teacher: {
            name: "李慧珍",
            title: "非遗剪纸传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png",
            desc: "非物质文化遗产剪纸项目代表性传承人，从事剪纸艺术创作与教学20余年，作品多次获得国家级奖项。"
          },
          reviews: [
            {
              name: "剪纸爱好者",
              avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
              rating: 5,
              content: "非常棒的课程！老师讲得很详细，从基础开始，零基础也能学会。"
            }
          ]
        },
        {
          id: 2,
          name: "瑶族刺绣基础技法",
          artist: "盘秀英",
          cover: "",
          episodes: 15,
          students: 1890,
          rating: 4.9,
          price: 199,
          description: "瑶族刺绣是国家级非物质文化遗产，本课程将系统讲解瑶族刺绣的基本针法、图案设计和色彩搭配。通过学习，你将掌握瑶族刺绣的核心技艺。",
          chapters: [
            {
              name: "第一章：刺绣基础知识",
              duration: "50分钟",
              expanded: true,
              lessons: [
                { name: "刺绣工具介绍", duration: "10分钟", isFree: true },
                { name: "布料的选择与处理", duration: "15分钟", isFree: false },
                { name: "基本针法练习", duration: "25分钟", isFree: false }
              ]
            },
            {
              name: "第二章：瑶族传统纹样",
              duration: "80分钟",
              expanded: false,
              lessons: [
                { name: "盘王印纹样", duration: "30分钟", isFree: false },
                { name: "八角花纹样", duration: "25分钟", isFree: false },
                { name: "太阳纹样", duration: "25分钟", isFree: false }
              ]
            }
          ],
          teacher: {
            name: "盘秀英",
            title: "瑶族刺绣传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg",
            desc: "瑶族刺绣省级代表性传承人，从事刺绣技艺传承工作30余年，培养了大批刺绣人才。"
          },
          reviews: [
            {
              name: "刺绣爱好者",
              avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
              rating: 5,
              content: "盘老师讲得非常细致，瑶族刺绣真的很美！"
            }
          ]
        },
        {
          id: 3,
          name: "传统花灯制作",
          artist: "陈光明",
          cover: "",
          episodes: 10,
          students: 1560,
          rating: 4.7,
          price: 129,
          description: "传统花灯制作技艺是珍贵的非物质文化遗产。本课程将从花灯骨架制作开始，教授裱糊、装饰等完整工艺流程。",
          chapters: [
            {
              name: "第一章：花灯基础知识",
              duration: "40分钟",
              expanded: true,
              lessons: [
                { name: "花灯的种类与特点", duration: "10分钟", isFree: true },
                { name: "工具与材料介绍", duration: "15分钟", isFree: false },
                { name: "骨架制作基础", duration: "15分钟", isFree: false }
              ]
            },
            {
              name: "第二章：花灯制作工艺",
              duration: "90分钟",
              expanded: false,
              lessons: [
                { name: "骨架扎制技巧", duration: "30分钟", isFree: false },
                { name: "裱糊工艺", duration: "30分钟", isFree: false },
                { name: "装饰与绘画", duration: "30分钟", isFree: false }
              ]
            }
          ],
          teacher: {
            name: "陈光明",
            title: "花灯制作技艺传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg",
            desc: "传统花灯制作技艺代表性传承人，家族四代从事花灯制作，作品远销海内外。"
          },
          reviews: [
            {
              name: "花灯爱好者",
              avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
              rating: 5,
              content: "终于学会了做花灯，陈老师教得很耐心！"
            }
          ]
        },
        {
          id: 4,
          name: "剪纸进阶课程",
          artist: "李慧珍",
          cover: "",
          episodes: 20,
          students: 678,
          rating: 4.9,
          price: 159,
          description: "剪纸进阶课程是传统剪纸技艺的高阶提升课程，本课程从复杂纹样设计入手，教授多层套色、精细剪刻、作品装裱等进阶工艺。",
          chapters: [
            {
              name: "第一章：复杂纹样设计",
              duration: "50分钟",
              expanded: true,
              lessons: [
                { name: "传统吉祥纹样解析", duration: "15分钟", isFree: true },
                { name: "多层套色剪纸构图", duration: "20分钟", isFree: false },
                { name: "阴刻与阳刻结合技法", duration: "15分钟", isFree: false }
              ]
            },
            {
              name: "第二章：精细剪刻工艺",
              duration: "120分钟",
              expanded: false,
              lessons: [
                { name: "精细线条剪刻技巧", duration: "30分钟", isFree: false },
                { name: "多层套色实操教学", duration: "45分钟", isFree: false },
                { name: "细节修整与作品定型", duration: "45分钟", isFree: false }
              ]
            }
          ],
          teacher: {
            name: "李慧珍",
            title: "非遗剪纸传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png",
            desc: "非物质文化遗产剪纸项目代表性传承人，从事剪纸艺术创作与教学40余年。"
          },
          reviews: []
        },
        {
          id: 5,
          name: "瑶族刺绣进阶",
          artist: "盘秀英",
          cover: "",
          episodes: 18,
          students: 423,
          rating: 4.8,
          price: 299,
          description: "瑶族刺绣高级技法，学习传统纹样的创作与设计。",
          chapters: [
            {
              name: "第一章：高级针法",
              duration: "60分钟",
              expanded: true,
              lessons: [
                { name: "盘金绣技法", duration: "20分钟", isFree: false },
                { name: "打籽绣技法", duration: "20分钟", isFree: false },
                { name: "套针绣技法", duration: "20分钟", isFree: false }
              ]
            }
          ],
          teacher: {
            name: "盘秀英",
            title: "瑶族刺绣传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg",
            desc: "瑶族刺绣省级代表性传承人。"
          },
          reviews: []
        },
        {
          id: 6,
          name: "花灯制作进阶",
          artist: "陈光明",
          cover: "",
          episodes: 12,
          students: 356,
          rating: 4.7,
          price: 199,
          description: "复杂花灯制作技艺，学习宫灯、走马灯等传统花灯。",
          chapters: [
            {
              name: "第一章：宫灯制作",
              duration: "90分钟",
              expanded: true,
              lessons: [
                { name: "宫灯骨架", duration: "30分钟", isFree: false },
                { name: "宫灯裱糊", duration: "30分钟", isFree: false },
                { name: "宫灯装饰", duration: "30分钟", isFree: false }
              ]
            }
          ],
          teacher: {
            name: "陈光明",
            title: "花灯制作技艺传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg",
            desc: "传统花灯制作技艺代表性传承人。"
          },
          reviews: []
        },
        {
          id: 7,
          name: "剪纸艺术鉴赏",
          artist: "李慧珍",
          cover: "",
          episodes: 8,
          students: 2340,
          rating: 4.9,
          price: 0,
          description: "了解剪纸艺术的文化内涵，免费课程。",
          chapters: [
            {
              name: "第一章：剪纸艺术史",
              duration: "60分钟",
              expanded: true,
              lessons: [
                { name: "剪纸的起源", duration: "15分钟", isFree: true },
                { name: "剪纸的发展", duration: "15分钟", isFree: true },
                { name: "剪纸的流派", duration: "30分钟", isFree: true }
              ]
            }
          ],
          teacher: {
            name: "李慧珍",
            title: "非遗剪纸传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png",
            desc: "非物质文化遗产剪纸项目代表性传承人。"
          },
          reviews: []
        },
        {
          id: 8,
          name: "瑶族文化讲座",
          artist: "盘秀英",
          cover: "",
          episodes: 6,
          students: 1890,
          rating: 4.8,
          price: 0,
          description: "瑶族文化与刺绣艺术讲座，免费课程。",
          chapters: [
            {
              name: "第一章：瑶族文化",
              duration: "60分钟",
              expanded: true,
              lessons: [
                { name: "瑶族历史", duration: "20分钟", isFree: true },
                { name: "瑶族服饰", duration: "20分钟", isFree: true },
                { name: "瑶族刺绣", duration: "20分钟", isFree: true }
              ]
            }
          ],
          teacher: {
            name: "盘秀英",
            title: "瑶族刺绣传承人",
            avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg",
            desc: "瑶族刺绣省级代表性传承人。"
          },
          reviews: []
        }
      ];
    },
    playVideo() {
      common_vendor.index.showToast({ title: "视频播放功能开发中", icon: "none" });
    },
    playLesson(lesson) {
      if (lesson.isFree || this.hasPurchased) {
        common_vendor.index.showToast({ title: `播放：${lesson.name}`, icon: "none" });
      } else {
        common_vendor.index.showModal({
          title: "提示",
          content: "购买后可观看完整课程",
          confirmText: "立即购买",
          success: (res) => {
            if (res.confirm)
              this.buyCourse();
          }
        });
      }
    },
    toggleChapter(index) {
      if (this.courseInfo.chapters && this.courseInfo.chapters[index]) {
        this.courseInfo.chapters[index].expanded = !this.courseInfo.chapters[index].expanded;
        this.$forceUpdate();
      }
    },
    toggleCollect() {
      this.isCollected = !this.isCollected;
      common_vendor.index.showToast({ title: this.isCollected ? "已收藏" : "已取消收藏", icon: "success" });
    },
    // ========== 分享功能（修复版） ==========
    shareCourse() {
      this.courseInfo.name || "非遗学堂";
      this.courseInfo.description || `跟${this.courseInfo.artist || "银发匠人"}学习传统手艺`;
      this.courseCover || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png";
      common_vendor.index.showModal({
        title: "分享课程",
        content: `点击右上角"..."按钮，选择"转发给好友"或"分享到朋友圈"`,
        showCancel: false,
        confirmText: "知道了"
      });
    },
    // ========== 分享功能结束 ==========
    startLearning() {
      if (this.hasPurchased) {
        common_vendor.index.showToast({ title: "课程播放功能开发中", icon: "none" });
      } else if (this.courseInfo.price > 0) {
        this.buyCourse();
      } else {
        this.hasPurchased = true;
        common_vendor.index.showToast({ title: "开始学习", icon: "success" });
      }
    },
    buyCourse() {
      common_vendor.index.showModal({
        title: "确认购买",
        content: `购买《${this.courseInfo.name}》价格：¥${this.courseInfo.price}`,
        confirmText: "确认支付",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "购买中..." });
            setTimeout(() => {
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({ title: "购买成功", icon: "success" });
              this.hasPurchased = true;
            }, 1e3);
          }
        }
      });
    },
    viewAllReviews() {
      common_vendor.index.showToast({ title: "全部评价功能开发中", icon: "none" });
    }
  },
  // 微信小程序页面分享配置（需要配合 button open-type="share" 使用）
  onShareAppMessage() {
    return {
      title: this.courseInfo.name || "非遗学堂",
      path: `/pages/mine/trade/courseDetail?id=${this.courseId}`,
      imageUrl: this.courseCover || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png"
    };
  },
  onShareTimeline() {
    return {
      title: this.courseInfo.name || "非遗学堂",
      query: `id=${this.courseId}`,
      imageUrl: this.courseCover || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png"
    };
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a, _b, _c;
  return common_vendor.e({
    a: $data.courseCover,
    b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args)),
    c: common_vendor.o((...args) => $options.playVideo && $options.playVideo(...args)),
    d: common_vendor.t($data.courseInfo.name || "课程加载中"),
    e: common_vendor.t($data.courseInfo.artist || "非遗匠人"),
    f: common_vendor.t($data.courseInfo.episodes || 0),
    g: common_vendor.t($data.courseInfo.students || 0),
    h: common_vendor.t($data.courseInfo.rating || 5),
    i: $data.courseInfo.price > 0
  }, $data.courseInfo.price > 0 ? {
    j: common_vendor.t($data.courseInfo.price)
  } : {}, {
    k: $data.courseInfo.chapters && $data.courseInfo.chapters.length > 0
  }, $data.courseInfo.chapters && $data.courseInfo.chapters.length > 0 ? {
    l: common_vendor.f($data.courseInfo.chapters, (chapter, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t(chapter.expanded ? "▼" : "▶"),
        b: common_vendor.t(chapter.name),
        c: common_vendor.t(chapter.duration),
        d: common_vendor.o(($event) => $options.toggleChapter(index), index),
        e: chapter.expanded
      }, chapter.expanded ? {
        f: common_vendor.f(chapter.lessons, (lesson, lIndex, i1) => {
          return {
            a: common_vendor.t(lesson.isFree ? "🔓" : "🔒"),
            b: common_vendor.t(lesson.name),
            c: common_vendor.t(lesson.duration),
            d: lIndex,
            e: common_vendor.o(($event) => $options.playLesson(lesson), lIndex)
          };
        })
      } : {}, {
        g: index
      });
    })
  } : {}, {
    m: common_vendor.t($data.courseInfo.description || "暂无课程介绍"),
    n: $options.getTeacherAvatar(),
    o: common_vendor.t(((_a = $data.courseInfo.teacher) == null ? void 0 : _a.name) || $data.courseInfo.artist || "非遗匠人"),
    p: common_vendor.t(((_b = $data.courseInfo.teacher) == null ? void 0 : _b.title) || "非遗传承人"),
    q: common_vendor.t(((_c = $data.courseInfo.teacher) == null ? void 0 : _c.desc) || "多年从事非遗技艺传承与教学，经验丰富。"),
    r: common_vendor.o((...args) => $options.viewAllReviews && $options.viewAllReviews(...args)),
    s: $data.courseInfo.reviews && $data.courseInfo.reviews.length > 0
  }, $data.courseInfo.reviews && $data.courseInfo.reviews.length > 0 ? {
    t: common_vendor.f($data.courseInfo.reviews, (review, index, i0) => {
      return {
        a: review.avatar || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
        b: common_vendor.t(review.name),
        c: common_vendor.f(5, (i, k1, i1) => {
          return {
            a: i
          };
        }),
        d: common_vendor.t(review.content),
        e: index
      };
    })
  } : {}, {
    v: common_vendor.t($data.isCollected ? "❤️" : "🤍"),
    w: common_vendor.o((...args) => $options.toggleCollect && $options.toggleCollect(...args)),
    x: common_vendor.o((...args) => $options.shareCourse && $options.shareCourse(...args)),
    y: common_vendor.t($data.hasPurchased ? "继续学习" : $data.courseInfo.price > 0 ? "立即购买" : "免费学习"),
    z: common_vendor.o((...args) => $options.startLearning && $options.startLearning(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-0b2a15ed"]]);
_sfc_main.__runtimeHooks = 6;
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/courseDetail.js.map
