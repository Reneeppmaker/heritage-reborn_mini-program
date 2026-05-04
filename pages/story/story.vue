<template>
  <view class="container">
    <view v-if="loading" class="loading-view">
      <text class="loading-text">加载中...</text>
    </view>

    <view v-else class="story-content">
      <!-- 封面 -->
      <view class="cover-section">
        <image :src="storyData.image" mode="aspectFill" class="cover-image"></image>
        <view class="title-overlay">
          <text class="goods-name">{{ storyData.name }}</text>
        </view>
      </view>

      <!-- 匠人故事 -->
      <view class="story-card">
        <view class="card-header">
          <text class="header-icon">👵</text>
          <text class="header-title">匠人故事</text>
        </view>
        <text class="card-text">{{ storyData.artistStory }}</text>
      </view>

      <!-- 制作过程 -->
      <view class="story-card">
        <view class="card-header">
          <text class="header-icon">✂️</text>
          <text class="header-title">制作过程</text>
        </view>
        <view class="process-list">
          <view class="process-step" v-for="(step, index) in storyData.processSteps" :key="index">
            <view class="step-num">{{ index + 1 }}</view>
            <text class="step-text">{{ step }}</text>
          </view>
        </view>
      </view>

      <!-- 文化内涵 -->
      <view class="story-card">
        <view class="card-header">
          <text class="header-icon">🏮</text>
          <text class="header-title">文化内涵</text>
        </view>
        <text class="card-text">{{ storyData.culturalMeaning }}</text>
      </view>

      <!-- 匠人祝福 -->
      <view class="blessing-card" v-if="storyData.blessing">
        <view class="card-header">
          <text class="header-icon">💝</text>
          <text class="header-title">匠人祝福</text>
        </view>
        <text class="blessing-text">“{{ storyData.blessing.text }}”</text>
        <text class="blessing-date">—— {{ storyData.blessing.date }}</text>
      </view>

      <!-- 匠人信息 -->
      <view class="artist-card">
        <image :src="storyData.artistAvatar" mode="aspectFill" class="artist-avatar"></image>
        <view class="artist-info">
          <text class="artist-name">{{ storyData.artistName }} · {{ storyData.artistAge }}岁</text>
          <text class="artist-title">{{ storyData.artistTitle }}</text>
        </view>
      </view>

      <!-- 底部按钮 -->
      <view class="bottom-btn" @click="goToDetail">
        <text>查看商品详情</text>
      </view>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      goodsId: '',
      goodsName: '',
      loading: true,
      storyData: {
        name: '',
        image: '',
        artistStory: '',
        processSteps: [],
        culturalMeaning: '',
        blessing: null,
        artistName: '',
        artistAge: '',
        artistTitle: '',
        artistAvatar: ''
      }
    };
  },
  onLoad(options) {
    this.goodsId = options.id;
    this.goodsName = options.name;
    this.loadStoryData();
  },
  methods: {
    loadStoryData() {
      this.loading = true;
      
      uni.request({
        url: API_BASE_URL + '/goods/detail/' + this.goodsId,
        method: 'GET',
        timeout: 5000,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            this.setStoryData(res.data.data);
            this.loading = false;
          } else {
            this.loadLocalStory();
          }
        },
        fail: () => { this.loadLocalStory(); }
      });
    },
    
    setStoryData(goods) {
      let artistInfo = this.getArtistInfo(goods.category, goods.name, goods.artist);
      this.storyData = {
        name: goods.name,
        image: goods.image || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png',
        artistStory: goods.artistStory || `${artistInfo.name}用心制作每一件作品，传承非遗文化。`,
        processSteps: goods.processSteps ? goods.processSteps.split(',') : ['选材备料', '精心制作', '细心打磨', '成品完成'],
        culturalMeaning: goods.culturalMeaning || goods.description || '每一件作品都承载着传统文化的魅力。',
        blessing: { text: goods.blessingText || '愿这件作品为您带来美好与祝福！', date: new Date().getFullYear() + '年' },
        artistName: artistInfo.name,
        artistAge: artistInfo.age,
        artistTitle: artistInfo.title,
        artistAvatar: artistInfo.avatar
      };
    },
    
    getArtistInfo(category, goodsName, artistName) {
      if (goodsName && goodsName.includes('松鹤延年')) {
        return { name: '李慧珍', age: 72, title: '非遗剪纸传承人 · 50年剪纸经验', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png' };
      }
      if (goodsName && goodsName.includes('盘王印')) {
        return { name: '盘秀英', age: 65, title: '瑶族刺绣省级传承人 · 60年刺绣经验', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg' };
      }
      if (goodsName && goodsName.includes('花灯')) {
        return { name: '陈光明', age: 68, title: '传统花灯制作匠人 · 50年花灯经验', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg' };
      }
      if (category === '剪纸') {
        return { name: '李慧珍', age: 72, title: '非遗剪纸传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png' };
      }
      if (category === '刺绣') {
        return { name: '盘秀英', age: 65, title: '瑶族刺绣省级传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg' };
      }
      if (category === '花灯') {
        return { name: '陈光明', age: 68, title: '传统花灯制作匠人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg' };
      }
      return { name: artistName || '非遗匠人', age: 60, title: '非遗手艺人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png' };
    },
    
    loadLocalStory() {
      const storyMap = {
        1: {
          name: '松鹤延年', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png',
          artistStory: '李阿姨自幼跟随母亲学习剪纸，从剪窗花到创作大幅作品，她用一把剪刀、一张红纸，记录下半个世纪的岁月变迁。',
          processSteps: ['起稿：构思设计，绘制草图', '刻剪：精心雕刻，千刻不落', '装裱：细心装裱，永久保存'],
          culturalMeaning: '"松鹤延年"是中国传统吉祥图案，松树象征长寿，仙鹤象征吉祥，两者结合寓意健康长寿。',
          blessing: { text: '愿这幅松鹤延年剪纸为您带来健康与吉祥！', date: '2026年春节' },
          artistName: '李慧珍', artistAge: 72, artistTitle: '非遗剪纸传承人', artistAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png'
        },
        2: {
          name: '瑶族盘王印', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png',
          artistStory: '盘奶奶从5岁开始学习刺绣，60年来坚持用手工刺绣记录瑶族文化。她说："每一针每一线都是瑶族人的记忆。"',
          processSteps: ['设计纹样', '选线配色', '手工刺绣', '装裱完成'],
          culturalMeaning: '盘王印是瑶族最具代表性的刺绣纹样，象征着祖先的庇佑和民族的团结。',
          blessing: { text: '一针一线皆心意，愿瑶族文化永流传！', date: '2026年春节' },
          artistName: '盘秀英', artistAge: 65, artistTitle: '瑶族刺绣省级传承人', artistAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg'
        },
        3: {
          name: '双凤朝阳花灯', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png',
          artistStory: '陈爷爷从15岁开始学习花灯制作，50余年坚守，只为点亮一盏盏传统花灯。他说："花灯是光明和希望的象征。"',
          processSteps: ['扎骨架', '糊裱彩纸', '绘制图案', '安装灯饰'],
          culturalMeaning: '双凤朝阳花灯寓意吉祥如意、光明前程，是传统节日中最受欢迎的灯彩之一。',
          blessing: { text: '愿这盏花灯照亮您的生活，带来光明与希望！', date: '2026年春节' },
          artistName: '陈光明', artistAge: 68, artistTitle: '传统花灯制作匠人', artistAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg'
        }
      };
      
      const data = storyMap[this.goodsId];
      if (data) {
        this.storyData = data;
      } else {
        this.storyData = {
          name: this.goodsName || '非遗作品',
          image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png',
          artistStory: '用心制作每一件作品，传承非遗文化。',
          processSteps: ['选材备料', '精心制作', '细心打磨', '成品完成'],
          culturalMeaning: '每一件作品都承载着传统文化的魅力。',
          blessing: { text: '愿这件作品为您带来美好与祝福！', date: new Date().getFullYear() + '年' },
          artistName: '非遗匠人', artistAge: 60, artistTitle: '非遗手艺人', artistAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png'
        };
      }
      this.loading = false;
    },
    
    goToDetail() {
      uni.navigateTo({ url: `/pages/detail/detail?id=${this.goodsId}&name=${this.storyData.name}` });
    }
  }
};
</script>

<style scoped>
.container { min-height: 100vh; background: #F8F5F0; padding-bottom: 40rpx; }
.loading-view { display: flex; justify-content: center; align-items: center; height: 100vh; }
.loading-text { font-size: 28rpx; color: #999; }
.story-content { padding: 0 30rpx; }

.cover-section { position: relative; width: 100%; height: 400rpx; margin-bottom: 30rpx; border-radius: 24rpx; overflow: hidden; }
.cover-image { width: 100%; height: 100%; }
.title-overlay { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.7)); padding: 40rpx 30rpx 20rpx; }
.goods-name { font-size: 36rpx; font-weight: bold; color: #fff; }

.story-card, .blessing-card, .artist-card { background: #fff; border-radius: 20rpx; padding: 30rpx; margin-bottom: 20rpx; }
.card-header { display: flex; align-items: center; gap: 12rpx; margin-bottom: 20rpx; padding-bottom: 16rpx; border-bottom: 2rpx solid #F5F0E6; }
.header-icon { font-size: 32rpx; }
.header-title { font-size: 28rpx; font-weight: 600; color: #d4af37; }
.card-text { font-size: 28rpx; color: #4A3A28; line-height: 1.6; }

.process-list { display: flex; flex-direction: column; gap: 16rpx; }
.process-step { display: flex; align-items: center; gap: 16rpx; }
.step-num { width: 48rpx; height: 48rpx; background: #d4af37; color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24rpx; }
.step-text { font-size: 26rpx; color: #5C4B32; }

.blessing-text { font-size: 28rpx; color: #8B5A2B; line-height: 1.5; display: block; margin-bottom: 12rpx; }
.blessing-date { font-size: 22rpx; color: #CBB786; display: block; }

.artist-card { display: flex; align-items: center; gap: 20rpx; }
.artist-avatar { width: 100rpx; height: 100rpx; border-radius: 50%; background: #E6D5B8; }
.artist-info { flex: 1; }
.artist-name { font-size: 28rpx; font-weight: 600; display: block; margin-bottom: 6rpx; }
.artist-title { font-size: 22rpx; color: #d4af37; }

.bottom-btn { background: #d4af37; color: #fff; text-align: center; padding: 28rpx; border-radius: 60rpx; font-size: 32rpx; font-weight: 600; margin-top: 20rpx; margin-bottom: 40rpx; }
</style>