<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <text class="search-icon">🔍</text>
        <input type="text" placeholder="搜索非遗作品、匠人或故事..." v-model="searchKeyword" @confirm="onSearch" />
      </view>
    </view>

    <!-- 轮播图 Banner -->
    <swiper class="banner" indicator-dots autoplay circular indicator-color="rgba(255,255,255,0.5)" indicator-active-color="#d4af37">
      <swiper-item v-for="(banner, index) in banners" :key="index" @click="goToBanner(banner)">
        <view class="banner-item" :style="{ backgroundImage: 'url(' + banner.image + ')', backgroundColor: banner.bgColor }">
          <view class="banner-mask"></view>
          <view class="banner-overlay">
            <text class="banner-title">{{ banner.title }}</text>
            <text class="banner-desc">{{ banner.desc }}</text>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <!-- 分类导航 -->
    <view class="category-wrap">
      <view class="category-item" v-for="(item, index) in categoryList" :key="index" @click="goToCategory(item.name)">
        <view class="category-img" :style="{ background: item.bgColor }">
          <text class="category-emoji">{{ item.emoji }}</text>
        </view>
        <text class="category-name">{{ item.name }}</text>
      </view>
    </view>

    <!-- 故事化作品推荐 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">📖 有故事的作品</text>
        <text class="section-more" @click="goToMore">查看更多</text>
      </view>
      <view class="story-list" v-if="storyList.length > 0">
        <view class="story-item" v-for="item in storyList" :key="item.id" @click="goDetail(item)">
          <view class="story-img" :style="{ backgroundImage: 'url(' + item.image + ')', backgroundColor: item.bgColor || '#d4af37' }">
            <view class="story-tag">一物一码</view>
          </view>
          <view class="story-info">
            <text class="story-name">{{ item.name }}</text>
            <text class="story-artist">{{ item.artist }} · {{ item.age || '?' }}岁</text>
            <text class="story-desc">{{ item.shortStory }}</text>
            <view class="story-footer">
              <text class="story-price">¥{{ item.price }}</text>
              <text class="story-scan" @click.stop="scanQRCode(item)">📱 扫码查看故事</text>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="loading-view">
        <text class="loading-text">加载中...</text>
      </view>
    </view>

    <!-- 匠人推荐 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">👵 银发匠人</text>
        <text class="section-more" @click="goToArtisans">更多匠人</text>
      </view>
      <scroll-view class="artisan-scroll" scroll-x show-scrollbar="false">
        <view class="artisan-item" v-for="item in artisanList" :key="item.id" @click="goToArtisan(item.id)">
          <view class="artisan-avatar">
            <image class="artisan-img" :src="item.avatar" mode="aspectFill" @error="onImageError"></image>
          </view>
          <text class="artisan-name">{{ item.name }}</text>
          <text class="artisan-skill">{{ item.skill }}</text>
          <view class="follow-btn" :class="{ followed: item.isFollowed }" @click.stop="toggleFollow(item)">
            <text>{{ item.isFollowed ? '已关注' : '+ 关注' }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 社区互动动态 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">💬 社区动态</text>
        <text class="section-more" @click="goToCommunity">更多动态</text>
      </view>
      <view class="post-item" v-for="item in posts" :key="item.id" @click="goToPost(item.id)">
        <view class="post-header">
          <view class="post-avatar">
            <text>{{ item.userAvatar || '👤' }}</text>
          </view>
          <view class="post-user">
            <text class="post-name">{{ item.userName }}</text>
            <text class="post-time">{{ item.time }}</text>
          </view>
        </view>
        <text class="post-content">{{ item.content }}</text>
        <view class="post-actions">
          <text class="action" @click.stop="likePost(item)">
            <text>{{ item.isLiked ? '❤️' : '🤍' }}</text>
            <text>{{ item.likes }}</text>
          </text>
          <text class="action" @click.stop="commentPost(item)">
            <text>💬</text>
            <text>{{ item.comments }}</text>
          </text>
          <text class="action" @click.stop="sharePost(item)">
            <text>📤</text>
            <text>分享</text>
          </text>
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
      searchKeyword: '',
      isLoading: false,
      originalGoodsList: [],
      banners: [
        { title: '松鹤延年', desc: '72岁李阿姨·50年剪纸人生', bgColor: '#8B4513', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png' },
        { title: '瑶族刺绣', desc: '一针一线，传承千年文化', bgColor: '#CD853F', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png' },
        { title: '传统花灯', desc: '点亮非遗之光', bgColor: '#B8860B', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png' }
      ],
      categoryList: [
        { name: '剪纸', emoji: '✂️', bgColor: '#E6D5B8' },
        { name: '瑶族刺绣', emoji: '🪡', bgColor: '#F0D8B0' },
        { name: '花灯', emoji: '🏮', bgColor: '#F5DEB3' },
        { name: '更多非遗', emoji: '🎨', bgColor: '#FAEBD7' }
      ],
      storyList: [],
      artisanList: [
        { id: 1, name: '李慧珍', skill: '剪纸传承人', emoji: '✂️', isFollowed: false, avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png' },
        { id: 2, name: '盘秀英', skill: '瑶族刺绣', emoji: '🪡', isFollowed: false, avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg' },
        { id: 3, name: '陈光明', skill: '花灯匠人', emoji: '🏮', isFollowed: false, avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg' },
        { id: 4, name: '王巧云', skill: '剪纸新秀', emoji: '✂️', isFollowed: false, avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/wangqiaoyun.png' }
      ],
      posts: [
        { id: 1, userName: '非遗小迷妹', userAvatar: '🌸', time: '2小时前', content: '收到了李阿姨的松鹤延年剪纸，太精美了！扫了二维码看了制作视频，真的很感动❤️', likes: 56, comments: 12, isLiked: false },
        { id: 2, userName: '文化传承者', userAvatar: '📖', time: '昨天', content: '认领了盘奶奶，收到了她亲手制作的刺绣小礼物，还有语音祝福！太温暖了', likes: 89, comments: 23, isLiked: false },
        { id: 3, userName: '花灯爱好者', userAvatar: '🏮', time: '昨天', content: '陈爷爷的花灯真的太美了，传统工艺不能丢！', likes: 45, comments: 8, isLiked: false }
      ]
    };
  },
  onLoad() {
    this.loadFollowStatus();
    this.loadGoodsList();
  },
  onShow() {
    this.loadFollowStatus();
  },
  onPullDownRefresh() {
    this.loadGoodsList();
    setTimeout(() => {
      uni.stopPullDownRefresh();
      uni.showToast({ title: '刷新成功', icon: 'success' });
    }, 1000);
  },
  methods: {
    onImageError(e) { console.log('图片加载失败'); },
    
    // 一物一码 - 扫码查看故事
    scanQRCode(item) {
      uni.showModal({
        title: '一物一码',
        content: `商品：${item.name}\n唯一ID：${item.id}\n\n扫描二维码即可查看完整匠人故事、制作过程和文化内涵`,
        confirmText: '查看故事',
        success: (res) => {
          if (res.confirm) {
            uni.navigateTo({ url: `/pages/story/story?id=${item.id}&name=${item.name}` });
          }
        }
      });
    },
    
    formatCategory(cat) {
      if (cat === 'papercut') return '剪纸';
      if (cat === 'embroidery') return '刺绣';
      if (cat === 'lantern') return '花灯';
      return cat;
    },
    
    getCategoryBgColor(category) {
      if (category === '剪纸') return '#E6D5B8';
      if (category === '刺绣') return '#F0D8B0';
      if (category === '花灯') return '#F5DEB3';
      return '#E6D5B8';
    },
    
    // 从后端加载商品列表
    loadGoodsList() {
      this.isLoading = true;
      uni.showLoading({ title: '加载中...' });
      
      uni.request({
        url: API_BASE_URL + '/goods/list',
        method: 'GET',
        timeout: 8000,
        success: (res) => {
          uni.hideLoading();
          this.isLoading = false;
          
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            this.originalGoodsList = res.data.data.map(item => ({
              id: item.id,
              name: item.name,
              category: this.formatCategory(item.category),
              artist: this.formatArtistName(item.artist),
              age: 60,
              bgColor: this.getCategoryBgColor(this.formatCategory(item.category)),
              price: item.price,
              image: (item.image || '').replace('/static', 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static'),
              shortStory: item.description || (item.name + '，感受非遗文化的魅力')
            }));
            this.storyList = [...this.originalGoodsList];
          } else {
            this.loadLocalGoods();
          }
        },
        fail: (err) => {
          uni.hideLoading();
          this.isLoading = false;
          console.log('请求后端失败，使用本地数据', err);
          this.loadLocalGoods();
          uni.showToast({ title: '使用本地数据', icon: 'none' });
        }
      });
    },
    
    formatArtistName(artist) {
      if (!artist) return '非遗匠人';
      if (typeof artist === 'string') return artist;
      if (typeof artist === 'object') {
        return Object.values(artist).join('');
      }
      return '非遗匠人';
    },
    
    loadLocalGoods() {
      this.originalGoodsList = [
        { id: 1, name: '松鹤延年', category: '剪纸', artist: '李慧珍', age: 72, bgColor: '#E6D5B8', price: '299', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png', shortStory: '耗时一周精心创作，承载健康长寿的美好祝愿' },
        { id: 2, name: '瑶族盘王印', category: '刺绣', artist: '盘秀英', age: 65, bgColor: '#F0D8B0', price: '399', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png', shortStory: '瑶族传统刺绣纹样，寓意吉祥平安' },
        { id: 3, name: '双凤朝阳花灯', category: '花灯', artist: '陈光明', age: 68, bgColor: '#F5DEB3', price: '159', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png', shortStory: '传统花灯技艺，节日氛围浓厚' }
      ];
      this.storyList = [...this.originalGoodsList];
    },
    
    loadFollowStatus() {
      const followList = uni.getStorageSync('followArtisansList') || [];
      const followedIds = followList.map(f => Number(f.id));
      this.artisanList.forEach(item => {
        item.isFollowed = followedIds.includes(Number(item.id));
      });
    },
    
    onSearch() {
      if (!this.searchKeyword.trim()) {
        uni.showToast({ title: '请输入搜索内容', icon: 'none' });
        return;
      }
      const keyword = this.searchKeyword.toLowerCase();
      this.storyList = this.originalGoodsList.filter(item => 
        item.name.toLowerCase().includes(keyword) || item.artist.toLowerCase().includes(keyword)
      );
      if (this.storyList.length === 0) {
        uni.showToast({ title: '未找到相关商品', icon: 'none' });
      } else {
        uni.showToast({ title: `找到${this.storyList.length}个商品`, icon: 'success' });
      }
    },
    
    goToBanner(banner) { uni.showToast({ title: banner.title, icon: 'none' }); },
    
    goToCategory(name) {
      uni.showLoading({ title: '加载中...' });
      setTimeout(() => {
        uni.hideLoading();
        let filteredList = [];
        if (name === '剪纸') {
          filteredList = this.originalGoodsList.filter(item => item.category === '剪纸');
        } else if (name === '瑶族刺绣') {
          filteredList = this.originalGoodsList.filter(item => item.category === '刺绣');
        } else if (name === '花灯') {
          filteredList = this.originalGoodsList.filter(item => item.category === '花灯');
        } else {
          filteredList = [...this.originalGoodsList];
        }
        this.storyList = filteredList;
        if (this.storyList.length === 0) {
          uni.showToast({ title: `${name}分类暂无作品`, icon: 'none' });
        } else {
          uni.showToast({ title: `${name} · ${this.storyList.length}件作品`, icon: 'none' });
        }
      }, 200);
    },
    
    goToMore() { uni.switchTab({ url: '/pages/mall/mall' }); },
    goToArtisans() { uni.showToast({ title: '更多匠人', icon: 'none' }); },
    goToCommunity() { uni.showToast({ title: '更多动态', icon: 'none' }); },
    goToPost(id) { uni.showToast({ title: '查看动态详情', icon: 'none' }); },
    goDetail(item) { uni.navigateTo({ url: `/pages/detail/detail?id=${item.id}&name=${item.name}` }); },
    goToArtisan(id) { const artisan = this.artisanList.find(a => a.id === id); uni.showToast({ title: `${artisan.name}的主页`, icon: 'none' }); },
    
    toggleFollow(item) {
      item.isFollowed = !item.isFollowed;
      let followList = uni.getStorageSync('followArtisansList') || [];
      if (item.isFollowed) {
        const exists = followList.some(f => Number(f.id) === Number(item.id));
        if (!exists) {
          followList.push({ id: item.id, name: item.name, skill: item.skill, avatar: item.avatar, followTime: new Date().toISOString() });
          uni.showToast({ title: `已关注${item.name}`, icon: 'success' });
        }
      } else {
        const index = followList.findIndex(f => Number(f.id) === Number(item.id));
        if (index > -1) { followList.splice(index, 1); uni.showToast({ title: `已取消关注${item.name}`, icon: 'none' }); }
      }
      uni.setStorageSync('followArtisansList', followList);
      const stats = uni.getStorageSync('userStats') || {};
      stats.followArtisans = followList.length;
      uni.setStorageSync('userStats', stats);
      uni.$emit('updateFollowCount', { count: followList.length });
      this.$forceUpdate();
    },
    
    likePost(post) { post.isLiked = !post.isLiked; post.likes += post.isLiked ? 1 : -1; uni.showToast({ title: post.isLiked ? '点赞成功' : '已取消点赞', icon: 'none' }); },
    commentPost(post) { uni.showToast({ title: '评论功能开发中', icon: 'none' }); },
    sharePost(post) { uni.showToast({ title: '分享功能开发中', icon: 'none' }); }
  }
};
</script>

<style scoped>
.container {
  background: #F8F5F0;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

.search-bar {
  padding: 20rpx 30rpx;
  background: #fff;
}
.search-input {
  background: #F5F0E6;
  border-radius: 60rpx;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  gap: 15rpx;
}
.search-icon { font-size: 32rpx; }
.search-input input { flex: 1; font-size: 28rpx; }

.banner {
  height: 320rpx;
  margin: 20rpx 30rpx;
  border-radius: 24rpx;
  overflow: hidden;
}
.banner-item {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 40rpx;
  position: relative;
  background-size: cover;
  background-position: center;
}
.banner-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.1) 100%);
  border-radius: 24rpx;
}
.banner-overlay { position: relative; z-index: 2; }
.banner-title { font-size: 40rpx; font-weight: bold; color: #fff; text-shadow: 2rpx 2rpx 4rpx rgba(0,0,0,0.3); }
.banner-desc { font-size: 24rpx; color: rgba(255,255,255,0.95); margin-top: 10rpx; text-shadow: 1rpx 1rpx 2rpx rgba(0,0,0,0.3); }

.category-wrap {
  display: flex;
  background: #fff;
  margin: 0 30rpx 20rpx;
  border-radius: 24rpx;
  padding: 30rpx 0;
}
.category-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 12rpx; }
.category-img { width: 100rpx; height: 100rpx; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.category-emoji { font-size: 50rpx; }
.category-name { font-size: 26rpx; color: #5C4B32; }

.section {
  background: #fff;
  margin: 0 30rpx 20rpx;
  border-radius: 24rpx;
  padding: 30rpx;
}
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24rpx; }
.section-title { font-size: 34rpx; font-weight: bold; color: #2C241A; }
.section-more { font-size: 26rpx; color: #d4af37; }

.loading-view { padding: 60rpx; text-align: center; }
.loading-text { font-size: 28rpx; color: #999; }

.story-item {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
  padding-bottom: 30rpx;
  border-bottom: 2rpx solid #F0E8DC;
}
.story-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.story-img {
  width: 200rpx;
  height: 200rpx;
  background: #d4af37;
  border-radius: 16rpx;
  position: relative;
  flex-shrink: 0;
  background-size: cover;
  background-position: center;
}
.story-tag {
  position: absolute;
  bottom: 10rpx;
  left: 10rpx;
  background: rgba(212, 175, 55, 0.95);
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}
.story-info { flex: 1; display: flex; flex-direction: column; gap: 8rpx; }
.story-name { font-size: 32rpx; font-weight: bold; color: #2C241A; }
.story-artist { font-size: 24rpx; color: #d4af37; }
.story-desc { font-size: 26rpx; color: #8B7A66; line-height: 1.4; }
.story-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 8rpx; }
.story-price { font-size: 32rpx; font-weight: bold; color: #d4af37; }
.story-scan { font-size: 22rpx; color: #8B7A66; background: #F5F0E6; padding: 6rpx 16rpx; border-radius: 30rpx; }

.artisan-scroll { white-space: nowrap; width: 100%; }
.artisan-item { display: inline-block; width: 200rpx; text-align: center; margin-right: 30rpx; }
.artisan-avatar { width: 120rpx; height: 120rpx; background: #E6D5B8; border-radius: 50%; margin: 0 auto 12rpx; overflow: hidden; }
.artisan-img { width: 100%; height: 100%; object-fit: cover; }
.artisan-name { font-size: 28rpx; font-weight: 500; display: block; }
.artisan-skill { font-size: 22rpx; color: #d4af37; display: block; margin: 6rpx 0; }
.follow-btn { background: #d4af37; color: #fff; font-size: 22rpx; padding: 6rpx 20rpx; border-radius: 30rpx; display: inline-block; margin-top: 8rpx; }
.follow-btn.followed { background: #E6D5B8; color: #8B7A66; }

.post-item { margin-bottom: 30rpx; padding-bottom: 30rpx; border-bottom: 2rpx solid #F0E8DC; }
.post-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.post-header { display: flex; gap: 15rpx; margin-bottom: 15rpx; }
.post-avatar { width: 70rpx; height: 70rpx; background: #E6D5B8; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 32rpx; }
.post-user { flex: 1; }
.post-name { font-size: 28rpx; font-weight: 500; display: block; }
.post-time { font-size: 22rpx; color: #999; }
.post-content { font-size: 28rpx; color: #4A3A28; line-height: 1.5; display: block; margin-bottom: 15rpx; }
.post-actions { display: flex; gap: 50rpx; }
.action { display: flex; align-items: center; gap: 8rpx; font-size: 26rpx; color: #999; }
</style>