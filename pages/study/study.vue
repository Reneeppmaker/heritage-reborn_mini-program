<template>
  <view class="container">
    <!-- 顶部Banner -->
    <view class="hero-banner">
      <text class="hero-title">非遗学堂</text>
      <text class="hero-desc">跟银发匠人学手艺 · 传承千年文化</text>
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <text class="search-icon">🔍</text>
        <input type="text" placeholder="搜索课程、匠人或技艺..." v-model="searchKeyword" @confirm="onSearch" />
      </view>
    </view>

    <!-- 课程分类 -->
    <scroll-view class="category-scroll" scroll-x>
      <view class="category-chip" :class="{ active: currentCategory === item.value }" 
            v-for="item in categories" :key="item.value" 
            @click="switchCategory(item.value)">
        <text>{{ item.name }}</text>
      </view>
    </scroll-view>

    <!-- 推荐匠人课程 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">👵 银发匠人 · 精品课程</text>
        <text class="section-more" @click="goToMoreCourses">查看全部</text>
      </view>
      <scroll-view class="course-scroll" scroll-x v-if="artisanCourses.length > 0">
        <view class="course-card" v-for="item in artisanCourses" :key="item.id" @click="goToCourse(item.id)">
          <view class="course-cover">
            <image v-if="item.cover && item.cover !== ''" class="course-cover-img" :src="item.cover" mode="aspectFill"></image>
            <view v-else class="course-cover-emoji">
              <text class="course-emoji">{{ item.emoji || '📖' }}</text>
            </view>
            <view class="artist-badge" v-if="item.isLive">🎤 匠人直播</view>
          </view>
          <text class="course-name">{{ item.name }}</text>
          <text class="course-artist">{{ item.artist }} · {{ item.age }}岁</text>
          <view class="course-footer">
            <text class="course-price" v-if="item.price > 0">¥{{ item.price }}</text>
            <text class="course-free" v-else>免费</text>
            <text class="course-students">{{ item.students }}人学过</text>
          </view>
        </view>
      </scroll-view>
      <view v-else class="loading-view">
        <text class="loading-text">加载中...</text>
      </view>
    </view>

    <!-- 热门课程推荐 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">🔥 热门推荐</text>
        <text class="section-more" @click="goToHotCourses">更多</text>
      </view>
      <view class="hot-course-list" v-if="hotCourses.length > 0">
        <view 
          class="hot-course-item" 
          v-for="item in hotCourses" 
          :key="item.id" 
          @click="goToCourse(item.id)"
        >
          <view class="hot-course-left">
            <view class="hot-course-img">
              <image v-if="item.cover && item.cover !== ''" class="hot-course-cover-img" :src="item.cover" mode="aspectFill"></image>
              <view v-else class="hot-course-emoji-box">
                <text class="hot-course-emoji">{{ item.emoji || '📖' }}</text>
              </view>
            </view>
            <view class="hot-course-info">
              <text class="hot-course-name">{{ item.name }}</text>
              <text class="hot-course-desc">{{ item.desc }}</text>
              <view class="hot-course-meta">
                <text>{{ item.artist }}</text>
                <text>{{ item.lessons }}节课</text>
              </view>
            </view>
          </view>
          <view class="hot-course-right">
            <text class="hot-course-price" v-if="item.price > 0">¥{{ item.price }}</text>
            <text class="hot-course-free" v-else>免费</text>
            <text class="hot-course-btn">去学习</text>
          </view>
        </view>
      </view>
      <view v-else class="loading-view">
        <text class="loading-text">加载中...</text>
      </view>
    </view>

    <!-- 匠人故事专区 -->
    <view class="section story-section">
      <view class="section-header">
        <text class="section-title">📖 匠人故事 · 手艺人生</text>
        <text class="section-more" @click="goToStories">更多故事</text>
      </view>
      <view class="story-list" v-if="stories.length > 0">
        <view class="story-card" v-for="item in stories" :key="item.id" @click="goToStory(item.id)">
          <view class="story-avatar">
            <image class="avatar-img" :src="item.image" mode="aspectFill"></image>
          </view>
          <view class="story-content">
            <text class="story-name">{{ item.name }} · {{ item.age }}岁</text>
            <text class="story-title">{{ item.title }}</text>
            <text class="story-brief">{{ item.brief }}</text>
            <view class="story-tags">
              <text class="tag" v-for="tag in item.tags" :key="tag">{{ tag }}</text>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="loading-view">
        <text class="loading-text">加载中...</text>
      </view>
    </view>

    <!-- 近期直播预告 -->
    <view class="section live-section">
      <view class="section-header">
        <text class="section-title">🎥 近期直播 · 与匠人面对面</text>
        <text class="section-more" @click="goToLives">全部直播</text>
      </view>
      <scroll-view class="live-scroll" scroll-x v-if="lives.length > 0">
        <view class="live-card" v-for="item in lives" :key="item.id" @click="goToLive(item.id)">
          <view class="live-cover">
            <image class="cover-img" :src="item.cover" mode="aspectFill"></image>
            <view class="live-tag">即将开始</view>
          </view>
          <text class="live-title">{{ item.title }}</text>
          <text class="live-artist">{{ item.artist }}</text>
          <text class="live-time">{{ item.time }}</text>
          <view class="remind-btn">提醒我</view>
        </view>
      </scroll-view>
      <view v-else class="loading-view">
        <text class="loading-text">加载中...</text>
      </view>
    </view>

    <!-- 学习足迹 -->
    <view class="section footprint-section" v-if="recentCourses.length > 0">
      <view class="section-header">
        <text class="section-title">📚 我的学习足迹</text>
        <text class="section-more" @click="goToMyLearning">查看全部</text>
      </view>
      <scroll-view class="footprint-scroll" scroll-x>
        <view class="footprint-item" v-for="item in recentCourses" :key="item.id" @click="goToCourse(item.id)">
          <view class="footprint-img">
            <image class="course-img" :src="item.image" mode="aspectFill"></image>
          </view>
          <text class="footprint-name">{{ item.name }}</text>
          <text class="footprint-progress">已学{{ item.progress }}%</text>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      searchKeyword: '',
      currentCategory: 'all',
      loading: false,
      categories: [
        { name: '全部', value: 'all' },
        { name: '剪纸', value: 'papercut' },
        { name: '瑶族刺绣', value: 'embroidery' },
        { name: '花灯', value: 'lantern' },
        { name: '免费', value: 'free' }
      ],
      artisanCourses: [],
      hotCourses: [],
      stories: [],
      lives: [],
      recentCourses: [
        { id: 1, name: '剪纸艺术入门', progress: 45, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png' },
        { id: 2, name: '瑶族刺绣基础技法', progress: 20, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png' }
      ]
    };
  },
  onLoad() {
    this.loadCourses();
    this.loadStories();
    this.loadLives();
  },
  onPullDownRefresh() {
    this.loadCourses();
    this.loadStories();
    this.loadLives();
    setTimeout(() => {
      uni.stopPullDownRefresh();
      uni.showToast({ title: '刷新成功', icon: 'success' });
    }, 1000);
  },
  methods: {
    // 获取课程图标（根据名称自动匹配）
    getCourseEmoji(name) {
      if (!name) return '📖';
      if (name.includes('剪纸')) return '✂️';
      if (name.includes('刺绣')) return '🪡';
      if (name.includes('花灯')) return '🏮';
      if (name.includes('鉴赏')) return '🎨';
      if (name.includes('讲座')) return '📖';
      return '📖';
    },
    
    // 获取课程封面图片路径（优先使用study目录下的新图片）
    getCourseCover(courseName) {
      // 根据课程名称匹配对应的图片
      if (courseName.includes('花灯进阶') || courseName.includes('花灯制作进阶')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg';
      }
      if (courseName.includes('剪纸鉴赏') || courseName.includes('剪纸艺术鉴赏')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg';
      }
      if (courseName.includes('瑶族讲座') || courseName.includes('瑶族文化讲座')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg';
      }
      // 默认使用mall目录下的图片
      if (courseName.includes('剪纸艺术入门')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png';
      }
      if (courseName.includes('瑶族刺绣基础')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png';
      }
      if (courseName.includes('传统花灯制作') && !courseName.includes('进阶')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png';
      }
      if (courseName.includes('剪纸进阶')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png';
      }
      if (courseName.includes('瑶族刺绣进阶')) {
        return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png';
      }
      return '';
    },
    
    // 加载课程列表
    loadCourses() {
      this.loading = true;
      uni.showLoading({ title: '加载中...' });
      
      uni.request({
        url: API_BASE_URL + '/course/list',
        method: 'GET',
        timeout: 8000,
        success: (res) => {
          uni.hideLoading();
          this.loading = false;
          
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            const courses = res.data.data;
            // 精品课程（前6个）
            this.artisanCourses = courses.slice(0, 6).map(item => ({
              id: item.id,
              name: item.name,
              artist: item.artist || '非遗匠人',
              age: 60,
              cover: this.getCourseCover(item.name) || item.cover,
              emoji: this.getCourseEmoji(item.name),
              price: item.price,
              students: item.students || Math.floor(Math.random() * 2000) + 500,
              isLive: false,
              desc: item.description,
              category: item.category,
              lessons: item.episodes || 10
            }));
            // 热门课程
            this.hotCourses = [...courses].sort((a, b) => (b.students || 0) - (a.students || 0)).slice(0, 4).map(item => ({
              id: item.id,
              name: item.name,
              artist: (item.artist || '非遗匠人') + ' · 60岁',
              desc: item.description || item.name,
              cover: this.getCourseCover(item.name) || item.cover,
              emoji: this.getCourseEmoji(item.name),
              price: item.price,
              lessons: item.episodes || 10,
              students: item.students,
              category: item.category
            }));
          } else {
            this.loadLocalCourses();
          }
        },
        fail: (err) => {
          uni.hideLoading();
          this.loading = false;
          console.log('请求后端失败，使用本地数据', err);
          this.loadLocalCourses();
          uni.showToast({ title: '使用本地数据', icon: 'none' });
        }
      });
    },
    
    // 本地备用课程数据（使用新增的图片）
    loadLocalCourses() {
      const allCourses = [
        { id: 1, name: '剪纸艺术入门', artist: '李慧珍', age: 72, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png', price: 99, students: 1240, desc: '零基础学习传统剪纸技艺', category: '剪纸', lessons: 12, emoji: '✂️' },
        { id: 2, name: '瑶族刺绣基础技法', artist: '盘秀英', age: 65, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png', price: 199, students: 856, desc: '瑶族非遗刺绣入门课程', category: '刺绣', lessons: 15, emoji: '🪡' },
        { id: 3, name: '传统花灯制作', artist: '陈光明', age: 68, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png', price: 129, students: 532, desc: '传统手工花灯制作工艺', category: '花灯', lessons: 10, emoji: '🏮' },
        { id: 4, name: '剪纸进阶课程', artist: '李慧珍', age: 72, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png', price: 159, students: 678, desc: '深入学习剪纸技巧', category: '剪纸', lessons: 20, emoji: '✂️' },
        { id: 5, name: '瑶族刺绣进阶', artist: '盘秀英', age: 65, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png', price: 299, students: 423, desc: '瑶族刺绣高级技法', category: '刺绣', lessons: 18, emoji: '🪡' },
        { id: 6, name: '花灯制作进阶', artist: '陈光明', age: 68, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg', price: 199, students: 356, desc: '复杂花灯制作技艺', category: '花灯', lessons: 12, emoji: '🏮' },
        { id: 7, name: '剪纸艺术鉴赏', artist: '李慧珍', age: 72, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg', price: 0, students: 2340, desc: '了解剪纸艺术的文化内涵', category: '剪纸', lessons: 8, emoji: '🎨' },
        { id: 8, name: '瑶族文化讲座', artist: '盘秀英', age: 65, cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg', price: 0, students: 1890, desc: '瑶族文化与刺绣艺术讲座', category: '刺绣', lessons: 6, emoji: '📖' }
      ];
      this.artisanCourses = allCourses.slice(0, 6);
      this.hotCourses = allCourses.slice(0, 4);
    },
    
    // 加载匠人故事
    loadStories() {
      this.stories = [
        { id: 1, name: '李慧珍', age: 72, title: '剪纸传承人 · 50年手艺人生', brief: '从剪窗花到创作大幅作品，她用一把剪刀记录下半个世纪的岁月变迁...', tags: ['剪纸', '非遗传承', '银发匠人'], image: '/static/study/lihuizhen.png' },
        { id: 2, name: '盘秀英', age: 65, title: '瑶族刺绣省级传承人', brief: '60年来坚持用手工刺绣记录瑶族文化，每一针每一线都是瑶族人的记忆...', tags: ['瑶族刺绣', '非遗', '手工艺'], image: '/static/study/panxiuying.jpg' },
        { id: 3, name: '陈光明', age: 68, title: '传统花灯制作匠人', brief: '50余年坚守，只为点亮一盏盏传统花灯，让更多人看到花灯的美...', tags: ['花灯', '传统工艺', '手艺人'], image: '/static/study/chenguangming.jpg' }
      ];
    },
    
    // 加载直播预告
    loadLives() {
      this.lives = [
        { id: 1, title: '剪纸大师现场教学', artist: '李慧珍 · 72岁', time: '明天 19:30', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/zhijiangongkaike.jpg' },
        { id: 2, title: '瑶族刺绣纹样讲解', artist: '盘秀英 · 65岁', time: '周五 20:00', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/cixiujiangjie.jpg' },
        { id: 3, title: '花灯制作工艺展示', artist: '陈光明 · 68岁', time: '周六 15:00', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengzhizuo.jpg' }
      ];
    },
    
    // 搜索功能
    onSearch() {
      if (!this.searchKeyword.trim()) {
        uni.showToast({ title: '请输入搜索内容', icon: 'none' });
        return;
      }
      
      const keyword = this.searchKeyword.toLowerCase();
      const allCourses = [
        { id: 1, name: '剪纸艺术入门', artist: '李慧珍', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png', price: 99, students: 1240, desc: '零基础学习传统剪纸技艺', lessons: 12, emoji: '✂️' },
        { id: 2, name: '瑶族刺绣基础技法', artist: '盘秀英', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png', price: 199, students: 856, desc: '学习瑶族传统刺绣纹样', lessons: 15, emoji: '🪡' },
        { id: 3, name: '传统花灯制作', artist: '陈光明', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png', price: 129, students: 532, desc: '亲手制作一盏传统花灯', lessons: 10, emoji: '🏮' },
        { id: 4, name: '剪纸进阶课程', artist: '李慧珍', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png', price: 159, students: 678, desc: '深入学习剪纸技巧', lessons: 20, emoji: '✂️' },
        { id: 5, name: '瑶族刺绣进阶', artist: '盘秀英', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png', price: 299, students: 423, desc: '瑶族刺绣高级技法', lessons: 18, emoji: '🪡' },
        { id: 6, name: '花灯制作进阶', artist: '陈光明', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg', price: 199, students: 356, desc: '复杂花灯制作技艺', lessons: 12, emoji: '🏮' },
        { id: 7, name: '剪纸艺术鉴赏', artist: '李慧珍', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg', price: 0, students: 2340, desc: '了解剪纸艺术的文化内涵', lessons: 8, emoji: '🎨' },
        { id: 8, name: '瑶族文化讲座', artist: '盘秀英', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg', price: 0, students: 1890, desc: '瑶族文化与刺绣艺术讲座', lessons: 6, emoji: '📖' }
      ];
      const filtered = allCourses.filter(item => 
        item.name.toLowerCase().includes(keyword) || 
        item.artist.toLowerCase().includes(keyword)
      );
      this.artisanCourses = filtered.slice(0, 4);
      this.hotCourses = filtered;
      if (filtered.length === 0) {
        uni.showToast({ title: '未找到相关课程', icon: 'none' });
      } else {
        uni.showToast({ title: `找到${filtered.length}门课程`, icon: 'success' });
      }
    },
    
    // 分类切换
    switchCategory(category) {
      this.currentCategory = category;
      
      const allCourses = [
        { id: 1, name: '剪纸艺术入门', artist: '李慧珍', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png', category: '剪纸', price: 99, students: 1240, desc: '零基础学习传统剪纸技艺', lessons: 12, emoji: '✂️' },
        { id: 2, name: '瑶族刺绣基础技法', artist: '盘秀英', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png', category: '刺绣', price: 199, students: 856, desc: '学习瑶族传统刺绣纹样', lessons: 15, emoji: '🪡' },
        { id: 3, name: '传统花灯制作', artist: '陈光明', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png', category: '花灯', price: 129, students: 532, desc: '亲手制作一盏传统花灯', lessons: 10, emoji: '🏮' },
        { id: 4, name: '剪纸进阶课程', artist: '李慧珍', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png', category: '剪纸', price: 159, students: 678, desc: '深入学习剪纸技巧', lessons: 20, emoji: '✂️' },
        { id: 5, name: '瑶族刺绣进阶', artist: '盘秀英', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png', category: '刺绣', price: 299, students: 423, desc: '瑶族刺绣高级技法', lessons: 18, emoji: '🪡' },
        { id: 6, name: '花灯制作进阶', artist: '陈光明', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg', category: '花灯', price: 199, students: 356, desc: '复杂花灯制作技艺', lessons: 12, emoji: '🏮' },
        { id: 7, name: '剪纸艺术鉴赏', artist: '李慧珍', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg', category: '剪纸', price: 0, students: 2340, desc: '了解剪纸艺术的文化内涵', lessons: 8, emoji: '🎨' },
        { id: 8, name: '瑶族文化讲座', artist: '盘秀英', cover: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg', category: '刺绣', price: 0, students: 1890, desc: '瑶族文化与刺绣艺术讲座', lessons: 6, emoji: '📖' }
      ];
      
      let filtered = [];
      if (category === 'all') {
        filtered = allCourses;
      } else if (category === 'free') {
        filtered = allCourses.filter(c => c.price === 0);
      } else if (category === 'papercut') {
        filtered = allCourses.filter(c => c.category === '剪纸');
      } else if (category === 'embroidery') {
        filtered = allCourses.filter(c => c.category === '刺绣');
      } else if (category === 'lantern') {
        filtered = allCourses.filter(c => c.category === '花灯');
      } else {
        filtered = allCourses;
      }
      
      this.artisanCourses = filtered.slice(0, 4).map(item => ({
        id: item.id,
        name: item.name,
        artist: item.artist,
        age: 60,
        cover: item.cover,
        emoji: item.emoji,
        price: item.price,
        students: item.students,
        isLive: false,
        desc: item.desc,
        lessons: item.lessons
      }));
      
      this.hotCourses = filtered.map(item => ({
        id: item.id,
        name: item.name,
        artist: item.artist + ' · 60岁',
        desc: item.desc,
        cover: item.cover,
        emoji: item.emoji,
        price: item.price,
        lessons: item.lessons,
        students: item.students
      }));
      
      uni.showToast({ title: this.categories.find(c => c.value === category)?.name || '切换分类', icon: 'none' });
    },
    
    // 跳转课程详情
    goToCourse(courseId) {
      console.log('跳转课程详情，ID:', courseId);
      uni.navigateTo({ url: `/pages/mine/trade/courseDetail?id=${courseId}` });
    },
    
    goToStory(storyId) {
      uni.showToast({ title: '匠人故事详情开发中', icon: 'none' });
    },
    
    goToLive(liveId) {
      uni.showModal({
        title: '直播预约',
        content: '开播前将提醒您',
        confirmText: '预约',
        success: (res) => {
          if (res.confirm) {
            uni.showToast({ title: '预约成功', icon: 'success' });
          }
        }
      });
    },
    
    goToMoreCourses() {
      uni.showToast({ title: '更多课程', icon: 'none' });
    },
    
    goToHotCourses() {
      uni.showToast({ title: '热门课程', icon: 'none' });
    },
    
    goToStories() {
      uni.showToast({ title: '更多匠人故事', icon: 'none' });
    },
    
    goToLives() {
      uni.showToast({ title: '全部直播', icon: 'none' });
    },
    
    goToMyLearning() {
      uni.navigateTo({ url: '/pages/mine/trade/courses' });
    }
  }
};
</script>

<style scoped>
.container {
  background: #F8F5F0;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

.hero-banner {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  padding: 50rpx 40rpx;
  margin: 0 0 20rpx;
}
.hero-title {
  font-size: 48rpx;
  font-weight: bold;
  color: #fff;
  display: block;
  margin-bottom: 12rpx;
}
.hero-desc {
  font-size: 26rpx;
  color: rgba(255,255,255,0.9);
}

.search-bar {
  padding: 0 30rpx 20rpx;
}
.search-input {
  background: #fff;
  border-radius: 60rpx;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  gap: 15rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.04);
}
.search-icon {
  font-size: 32rpx;
}
.search-input input {
  flex: 1;
  font-size: 28rpx;
}

.category-scroll {
  white-space: nowrap;
  padding: 0 30rpx 20rpx;
}
.category-chip {
  display: inline-block;
  padding: 12rpx 32rpx;
  background: #fff;
  border-radius: 40rpx;
  font-size: 28rpx;
  color: #5C4B32;
  margin-right: 20rpx;
}
.category-chip.active {
  background: #d4af37;
  color: #fff;
}

.section {
  background: #fff;
  margin: 0 30rpx 24rpx;
  border-radius: 24rpx;
  padding: 30rpx;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}
.section-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #2C241A;
}
.section-more {
  font-size: 26rpx;
  color: #d4af37;
}

.loading-view {
  padding: 40rpx;
  text-align: center;
}
.loading-text {
  font-size: 28rpx;
  color: #999;
}

.course-scroll {
  white-space: nowrap;
}
.course-card {
  display: inline-block;
  width: 260rpx;
  margin-right: 24rpx;
}
.course-cover {
  width: 260rpx;
  height: 200rpx;
  border-radius: 20rpx;
  position: relative;
  margin-bottom: 16rpx;
  overflow: hidden;
  background: #E6D5B8;
  display: flex;
  align-items: center;
  justify-content: center;
}
.course-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.course-cover-emoji {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
.course-emoji {
  font-size: 80rpx;
}
.artist-badge {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  background: #d4af37;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}
.course-name {
  font-size: 28rpx;
  font-weight: 600;
  display: block;
  color: #2C241A;
}
.course-artist {
  font-size: 22rpx;
  color: #d4af37;
  display: block;
  margin: 6rpx 0;
}
.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8rpx;
}
.course-price {
  font-size: 28rpx;
  font-weight: bold;
  color: #d4af37;
}
.course-free {
  font-size: 26rpx;
  color: #52c41a;
}
.course-students {
  font-size: 20rpx;
  color: #999;
}

.hot-course-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
.hot-course-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 2rpx solid #F5F0E6;
}
.hot-course-item:last-child {
  border-bottom: none;
}
.hot-course-left {
  display: flex;
  gap: 20rpx;
  flex: 1;
  min-width: 0;
}
.hot-course-img {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  overflow: hidden;
  flex-shrink: 0;
  background: #E6D5B8;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hot-course-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hot-course-emoji-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
.hot-course-emoji {
  font-size: 50rpx;
}
.hot-course-info {
  flex: 1;
  min-width: 0;
}
.hot-course-name {
  font-size: 30rpx;
  font-weight: 600;
  display: block;
  margin-bottom: 8rpx;
}
.hot-course-desc {
  font-size: 24rpx;
  color: #8B7A66;
  display: block;
  margin-bottom: 8rpx;
}
.hot-course-meta {
  display: flex;
  gap: 20rpx;
  font-size: 22rpx;
  color: #999;
}
.hot-course-right {
  flex-shrink: 0;
  text-align: right;
}
.hot-course-price {
  font-size: 30rpx;
  font-weight: bold;
  color: #d4af37;
  display: block;
}
.hot-course-free {
  font-size: 28rpx;
  color: #52c41a;
  display: block;
}
.hot-course-btn {
  font-size: 24rpx;
  color: #d4af37;
  margin-top: 8rpx;
  display: inline-block;
}

.story-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
.story-card {
  display: flex;
  gap: 20rpx;
  padding: 16rpx 0;
  border-bottom: 2rpx solid #F5F0E6;
}
.story-card:last-child {
  border-bottom: none;
}
.story-avatar {
  width: 100rpx;
  height: 100rpx;
  background: #E6D5B8;
  overflow: hidden;
  border-radius: 50%;
}
.story-avatar .avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.story-content {
  flex: 1;
}
.story-name {
  font-size: 28rpx;
  font-weight: 600;
  display: block;
  color: #2C241A;
}
.story-title {
  font-size: 24rpx;
  color: #d4af37;
  display: block;
  margin: 6rpx 0;
}
.story-brief {
  font-size: 26rpx;
  color: #8B7A66;
  line-height: 1.4;
  display: block;
  margin-bottom: 10rpx;
}
.story-tags {
  display: flex;
  gap: 12rpx;
}
.tag {
  font-size: 20rpx;
  background: #F5F0E6;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  color: #8B7A66;
}

.live-scroll {
  white-space: nowrap;
}
.live-card {
  display: inline-block;
  width: 280rpx;
  margin-right: 20rpx;
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}
.live-cover {
  width: 100%;
  height: 200rpx;
  position: relative;
  margin-bottom: 12rpx;
  background: #E6D5B8;
}
.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.live-tag {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  background: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}
.live-title {
  font-size: 28rpx;
  font-weight: 600;
  display: block;
  color: #2C241A;
}
.live-artist {
  font-size: 22rpx;
  color: #d4af37;
  display: block;
  margin: 4rpx 0;
}
.live-time {
  font-size: 22rpx;
  color: #999;
  display: block;
  margin: 4rpx 0;
}
.remind-btn {
  background: #F5F0E6;
  text-align: center;
  padding: 8rpx 0;
  border-radius: 30rpx;
  font-size: 22rpx;
  color: #d4af37;
  margin-top: 10rpx;
}

.footprint-scroll {
  white-space: nowrap;
}
.footprint-item {
  display: inline-block;
  width: 160rpx;
  text-align: center;
  margin-right: 24rpx;
}
.footprint-img {
  width: 160rpx;
  height: 160rpx;
  background: #E6D5B8;
  border-radius: 20rpx;
  margin-bottom: 12rpx;
  overflow: hidden;
}
.course-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.footprint-name {
  font-size: 26rpx;
  font-weight: 500;
  display: block;
}
.footprint-progress {
  font-size: 22rpx;
  color: #d4af37;
  display: block;
  margin-top: 4rpx;
}
</style>