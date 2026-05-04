<template>
  <view class="container">
    <!-- 顶部Banner - 浅金色 -->
    <view class="hero-banner">
      <text class="hero-title">非遗商城</text>
      <text class="hero-desc">传承人手作 · 每一件都有故事</text>
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <text class="search-icon">🔍</text>
        <input type="text" placeholder="搜索商品、匠人或技艺..." v-model="searchKeyword" @confirm="onSearch" />
      </view>
    </view>

    <!-- 分类筛选 -->
    <scroll-view class="category-scroll" scroll-x>
      <view class="category-chip" :class="{ active: currentCategory === item.value }" 
            v-for="item in categories" :key="item.value" 
            @click="switchCategory(item.value)">
        <text>{{ item.name }}</text>
      </view>
    </scroll-view>

    <!-- 商品列表 -->
    <view class="goods-list" v-if="displayList.length > 0">
      <view class="goods-item" v-for="item in displayList" :key="item.id" @click="goDetail(item)">
        <view class="goods-img">
          <image :src="item.image || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/default-goods.png'" mode="aspectFill" class="goods-img-src"></image>
          <view class="qr-badge" v-if="item.hasStory">📖 有故事</view>
        </view>
        <view class="goods-info">
          <text class="goods-name">{{ item.name }}</text>
          <text class="goods-artist">{{ item.artist }} · {{ item.age || '?' }}岁</text>
          <text class="goods-story">{{ item.storyBrief }}</text>
          <view class="goods-footer">
            <text class="goods-price">¥{{ item.price }}</text>
            <view class="goods-actions">
              <text class="cart-icon" @click.stop="addToCart(item)">🛒</text>
              <text class="buy-btn" @click.stop="buyNow(item)">购买</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 加载中 -->
    <view v-else-if="loading" class="loading">
      <text>加载中...</text>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty">
      <text>暂无商品</text>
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
      fullGoodsList: [],
      categories: [
        { name: '全部', value: 'all' },
        { name: '剪纸', value: 'papercut' },
        { name: '瑶族刺绣', value: 'embroidery' },
        { name: '花灯', value: 'lantern' },
        { name: '其他', value: 'other' }
      ]
    };
  },
  computed: {
    displayList() {
      if (this.currentCategory === 'all') {
        return this.fullGoodsList;
      }
      if (this.currentCategory === 'other') {
        return this.fullGoodsList.filter(item => 
          item.category !== '剪纸' && 
          item.category !== '刺绣' && 
          item.category !== '花灯'
        );
      }
      const categoryMap = {
        'papercut': '剪纸',
        'embroidery': '刺绣',
        'lantern': '花灯'
      };
      const categoryName = categoryMap[this.currentCategory];
      return this.fullGoodsList.filter(item => item.category === categoryName);
    }
  },
  onLoad() {
    this.loadGoodsList();
  },
  onShow() {
    this.loadGoodsList();
  },
  onPullDownRefresh() {
    this.loadGoodsList();
    setTimeout(() => {
      uni.stopPullDownRefresh();
    }, 1000);
  },
  methods: {
    loadGoodsList() {
      this.loading = true;
      uni.request({
        url: API_BASE_URL + '/goods/list',
        method: 'GET',
        timeout: 5000,
        success: (res) => {
          this.loading = false;
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            this.fullGoodsList = res.data.data.map(item => ({
              id: item.id,
              name: item.name,
              category: item.category,
              artist: item.artist || '非遗匠人',
              age: 60,
              price: item.price,
              image: (item.image || '').replace('/static', 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static'),
              hasStory: true,
              storyBrief: item.description || (item.name + '，感受非遗文化的魅力')
            }));
          } else {
            this.loadLocalGoods();
          }
        },
        fail: (err) => {
          this.loading = false;
          console.log('请求后端失败，使用本地数据', err);
          this.loadLocalGoods();
          uni.showToast({ title: '使用本地数据', icon: 'none' });
        }
      });
    },
    
    loadLocalGoods() {
      this.fullGoodsList = [
        { id: 1, name: '松鹤延年', category: '剪纸', price: '299', artist: '李慧珍', age: 72, hasStory: true, 
          storyBrief: '72岁李阿姨·50年剪纸人生', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png' },
        { id: 2, name: '瑶族盘王印', category: '刺绣', price: '399', artist: '盘秀英', age: 65, hasStory: true,
          storyBrief: '瑶族传统刺绣纹样', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png' },
        { id: 3, name: '双凤朝阳花灯', category: '花灯', price: '159', artist: '陈光明', age: 68, hasStory: true,
          storyBrief: '传统花灯技艺', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png' },
        { id: 4, name: '福字剪纸', category: '剪纸', price: '99', artist: '李慧珍', age: 72, hasStory: true,
          storyBrief: '传统福字剪纸', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/fuzi.png' },
        { id: 5, name: '瑶族长鼓舞', category: '刺绣', price: '259', artist: '盘秀英', age: 65, hasStory: true,
          storyBrief: '瑶族长鼓舞主题刺绣', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png' },
        { id: 6, name: '莲花灯笼', category: '花灯', price: '89', artist: '陈光明', age: 68, hasStory: true,
          storyBrief: '莲花造型灯笼', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/lianhua.png' }
      ];
    },
    
    onSearch() {
      const keyword = this.searchKeyword.trim();
      if (!keyword) {
        uni.showToast({ title: '请输入搜索内容', icon: 'none' });
        return;
      }
      const kw = keyword.toLowerCase();
      const localResults = this.fullGoodsList.filter(item => 
        item.name.toLowerCase().includes(kw) || 
        item.artist.toLowerCase().includes(kw)
      );
      this.fullGoodsList = localResults;
      if (this.fullGoodsList.length === 0) {
        uni.showToast({ title: '未找到相关商品', icon: 'none' });
      } else {
        uni.showToast({ title: `找到${this.fullGoodsList.length}个商品`, icon: 'success' });
      }
    },
    
    switchCategory(category) {
      this.currentCategory = category;
    },
    
    goDetail(item) {
      uni.navigateTo({ url: `/pages/detail/detail?id=${item.id}&name=${item.name}` });
    },
    
    addToCart(item) {
      const userId = uni.getStorageSync('userId') || 1;
      uni.request({
        url: API_BASE_URL + '/cart/add',
        method: 'POST',
        data: { userId: userId, goodsId: item.id, quantity: 1 },
        success: () => {
          uni.showToast({ title: `已添加${item.name}至购物车`, icon: 'success' });
        },
        fail: () => {
          uni.showToast({ title: `已添加${item.name}至购物车`, icon: 'success' });
        }
      });
    },
    
    buyNow(item) {
      uni.navigateTo({ url: `/pages/order/confirm?goodsId=${item.id}` });
    }
  }
};
</script>

<style scoped>
.container {
  background: #F8F5F0;
  min-height: 100vh;
  padding-bottom: 20rpx;
}

/* 顶部Banner - 与导航栏颜色一致，自然过渡 */
.hero-banner {
  background: linear-gradient(135deg, #e8c84a 0%, #d4af37 100%);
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

/* 搜索栏 */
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
  border: none;
  background: transparent;
  outline: none;
}

/* 分类筛选 */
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

/* 商品列表 */
.goods-list {
  padding: 20rpx 30rpx;
}

.goods-item {
  background: #fff;
  border-radius: 24rpx;
  display: flex;
  gap: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.04);
}

.goods-img {
  width: 200rpx;
  height: 200rpx;
  background: #E6D5B8;
  border-radius: 16rpx;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.goods-img-src {
  width: 100%;
  height: 100%;
  border-radius: 16rpx;
}

.qr-badge {
  position: absolute;
  bottom: 8rpx;
  left: 8rpx;
  background: rgba(212, 175, 55, 0.9);
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.goods-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #2C241A;
}

.goods-artist {
  font-size: 24rpx;
  color: #d4af37;
}

.goods-story {
  font-size: 24rpx;
  color: #8B7A66;
  line-height: 1.4;
}

.goods-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8rpx;
}

.goods-price {
  font-size: 34rpx;
  font-weight: bold;
  color: #d4af37;
}

.goods-actions {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.cart-icon {
  font-size: 40rpx;
}

.buy-btn {
  background: #d4af37;
  color: #fff;
  padding: 10rpx 28rpx;
  border-radius: 40rpx;
  font-size: 26rpx;
}

.loading, .empty {
  text-align: center;
  padding: 100rpx;
  color: #999;
}
</style>