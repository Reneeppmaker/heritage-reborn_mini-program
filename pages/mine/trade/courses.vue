<template>
  <view class="container">
    <!-- 学习进度概览 -->
    <view class="progress-card">
      <text class="progress-title">学习进度</text>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: overallProgress + '%' }"></view>
      </view>
      <text class="progress-text">已完成 {{ overallProgress }}%</text>
    </view>

    <!-- 课程列表 -->
    <view class="course-list">
      <view class="course-item" v-for="course in courses" :key="course.id" @click="goCourseDetail(course)">
        <image :src="course.image" mode="aspectFill" class="course-img"></image>
        <view class="course-info">
          <text class="course-name">{{ course.name }}</text>
          <text class="course-artist">{{ course.artist }}</text>
          <view class="course-progress">
            <view class="progress-bar-small">
              <view class="progress-fill-small" :style="{ width: course.progress + '%' }"></view>
            </view>
            <text class="progress-num">{{ course.progress }}%</text>
          </view>
          <button class="btn-continue" v-if="course.progress < 100">继续学习</button>
          <button class="btn-completed" v-else>已完成</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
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
      const userId = uni.getStorageSync('userId') || 1;
      uni.showLoading({ title: '加载中...' });
      
      uni.request({
        url: API_BASE_URL + '/course/myList',
        method: 'GET',
        data: { userId },
        timeout: 5000,
        success: (res) => {
          uni.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            this.courses = res.data.data.map(item => ({
              id: item.id,
              name: item.name,
              artist: item.artist || '非遗传承人',
              progress: item.progress || 0,
              image: item.image || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png'
            }));
            this.calculateAndSaveStats();
          } else {
            this.loadLocalCourses();
          }
        },
        fail: (err) => {
          uni.hideLoading();
          console.log('请求后端失败，使用本地数据', err);
          this.loadLocalCourses();
        }
      });
    },
    
    // 本地备用数据
    loadLocalCourses() {
      const savedCourses = uni.getStorageSync('myCourses');
      if (savedCourses && savedCourses.length) {
        this.courses = savedCourses;
      } else {
        this.courses = [
          { id: 1, name: '剪纸艺术入门', artist: '李慧珍', progress: 60, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png' },
          { id: 2, name: '瑶族刺绣基础技法', artist: '盘秀英', progress: 30, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png' },
          { id: 3, name: '传统花灯制作', artist: '陈光明', progress: 100, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png' }
        ];
      }
      this.calculateAndSaveStats();
    },
    
    // 计算并保存统计数据
    calculateAndSaveStats() {
      let totalProgress = 0;
      this.courses.forEach(course => {
        totalProgress += course.progress || 0;
      });
      this.overallProgress = this.courses.length > 0 ? Math.round(totalProgress / this.courses.length) : 0;
      const learningDays = this.courses.length * 5 + 30;
      
      // 保存到本地
      uni.setStorageSync('myCourses', this.courses);
      const stats = uni.getStorageSync('userStats') || {};
      stats.learningDays = learningDays;
      uni.setStorageSync('userStats', stats);
      
      // 发送事件通知 mine 页面更新
      uni.$emit('updateLearningProgress', { 
        progress: this.overallProgress, 
        days: learningDays 
      });
      
      console.log('学习进度更新:', this.overallProgress + '%', '学习天数:', learningDays);
    },
    
    // 更新单个课程进度（模拟学习）
    updateProgress(course) {
      // 模拟增加进度
      let newProgress = course.progress + 10;
      if (newProgress > 100) newProgress = 100;
      course.progress = newProgress;
      
      // 保存到本地
      uni.setStorageSync('myCourses', this.courses);
      
      // 重新计算总体进度
      this.calculateAndSaveStats();
      
      // 发送刷新事件
      uni.$emit('refreshUserStats');
      
      uni.showToast({ 
        title: `学习进度 ${newProgress}%`, 
        icon: 'success' 
      });
      
      // 如果有后端接口，调用后端
      const userId = uni.getStorageSync('userId') || 1;
      uni.request({
        url: API_BASE_URL + '/course/updateProgress',
        method: 'POST',
        data: {
          userId: userId,
          courseId: course.id,
          progress: newProgress
        }
      });
    },
    
    goCourseDetail(course) {
      uni.navigateTo({ url: `/pages/mine/trade/courseDetail?id=${course.id}` });
    }
  }
};
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #F8F5F0;
  padding: 20rpx 30rpx;
}

.progress-card {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 30rpx;
}

.progress-title {
  font-size: 28rpx;
  color: #fff;
  opacity: 0.9;
  display: block;
  margin-bottom: 20rpx;
}

.progress-bar {
  background: rgba(255,255,255,0.3);
  border-radius: 16rpx;
  height: 16rpx;
  overflow: hidden;
}

.progress-fill {
  background: #fff;
  border-radius: 16rpx;
  height: 100%;
}

.progress-text {
  font-size: 24rpx;
  color: #fff;
  display: block;
  margin-top: 16rpx;
}

.course-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.course-item {
  background: #fff;
  border-radius: 20rpx;
  display: flex;
  padding: 24rpx;
  gap: 20rpx;
}

.course-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 16rpx;
  background: #E6D5B8;
  flex-shrink: 0;
}

.course-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.course-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #2C241A;
}

.course-artist {
  font-size: 22rpx;
  color: #d4af37;
}

.course-progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin: 8rpx 0;
}

.progress-bar-small {
  flex: 1;
  background: #F0E8DC;
  border-radius: 10rpx;
  height: 10rpx;
  overflow: hidden;
}

.progress-fill-small {
  background: #d4af37;
  border-radius: 10rpx;
  height: 100%;
}

.progress-num {
  font-size: 22rpx;
  color: #d4af37;
  min-width: 50rpx;
}

.btn-continue, .btn-completed {
  font-size: 24rpx;
  padding: 10rpx 0;
  border-radius: 30rpx;
  margin-top: 8rpx;
  width: 160rpx;
  text-align: center;
}

.btn-continue {
  background: #d4af37;
  color: #fff;
}

.btn-completed {
  background: #f0f0f0;
  color: #999;
}
</style>