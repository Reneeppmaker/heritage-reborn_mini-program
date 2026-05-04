<template>
  <view class="container">
    <!-- 作品图片区域 -->
    <view class="goods-image" :style="{ backgroundImage: 'url(' + goodsImage + ')', backgroundColor: '#d4af37' }">
      <!-- 一物一码入口 -->
      <view class="qr-code-tag" @click="goToStory">
        <text>📖 查看匠人故事</text>
      </view>
    </view>

    <!-- 作品基本信息 -->
    <view class="info-card">
      <text class="title">{{ goodsName }}</text>
      <view class="artist-info">
        <view class="artist-avatar">
          <image class="avatar-img" :src="artist.avatar || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png'" mode="aspectFill"></image>
        </view>
        <view class="artist-detail">
          <text class="artist-name">{{ artist.name }} · {{ artist.age }}岁</text>
          <text class="artist-title">{{ artist.title }}</text>
        </view>
        <view class="follow-artist" :class="{ followed: isFollowed }" @click="toggleFollow">
          <text>{{ isFollowed ? '已关注' : '+ 关注' }}</text>
        </view>
      </view>
      <text class="price">¥ {{ price }}</text>
    </view>

    <!-- 商品简介 -->
    <view class="desc-card">
      <text class="desc-title">商品简介</text>
      <text class="desc-content">{{ description }}</text>
    </view>

    <!-- 互动区 - 用户评价 -->
    <view class="interaction-section">
      <view class="section-title">💬 用户评价</view>
      <view class="comment-item" v-for="comment in comments" :key="comment.id">
        <view class="comment-header">
          <text class="comment-user">{{ comment.user }}</text>
          <text class="comment-time">{{ comment.time }}</text>
        </view>
        <text class="comment-content">{{ comment.content }}</text>
      </view>
      <view class="write-comment" v-if="hasPurchased" @click="writeComment">
        <text>📝 写评价</text>
      </view>
      <view class="write-comment disabled" v-else @click="showBuyTip">
        <text>🔒 购买后可评价</text>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="btm-bar">
      <view class="btm-left">
        <view class="action-icon" @click="toggleFavorite">
          <view class="icon-circle"><text class="star-icon">{{ isFavorited ? '★' : '☆' }}</text></view>
          <text class="action-text">收藏</text>
        </view>
        <button class="share-button" open-type="share" hover-class="none">
          <view class="action-icon">
            <view class="icon-circle"><text class="share-icon">↗</text></view>
            <text class="action-text">分享</text>
          </view>
        </button>
      </view>
      <view class="btm-right">
        <view class="btn cart" @click="addToCart">加入购物车</view>
        <view class="btn buy" @click="buyNow">立即购买</view>
      </view>
    </view>

    <!-- 写评价弹窗 -->
    <view class="comment-modal" v-if="showCommentModal" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">写评价</text>
          <text class="modal-close" @click="closeModal">✕</text>
        </view>
        <textarea class="modal-input" v-model="commentText" placeholder="分享您的购买感受，让更多人了解非遗文化..." maxlength="200" auto-focus></textarea>
        <view class="modal-footer">
          <text class="word-count">{{ commentText.length }}/200</text>
          <view class="submit-btn" @click="submitComment">发送评价</view>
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
      goodsId: '',
      goodsName: '',
      goodsImage: '',
      price: '0',
      description: '',
      isFavorited: false,
      isFollowed: false,
      hasPurchased: false,
      artist: { name: '', age: '', title: '', avatar: '' },
      comments: [],
      showCommentModal: false,
      commentText: ''
    };
  },
  onLoad(options) {
    this.goodsId = options.id;
    this.goodsName = options.name;
    this.checkPurchaseStatus();
    this.loadGoodsDetail();
    this.loadFavoriteStatus();
    this.loadFollowStatus();
    this.loadComments();
  },
  onShareAppMessage() {
    return {
      title: this.goodsName + ' - 遗脉新生',
      path: '/pages/detail/detail?id=' + this.goodsId + '&name=' + this.goodsName,
      imageUrl: this.goodsImage || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png'
    };
  },
  onShareTimeline() {
    return {
      title: this.goodsName + ' - 遗脉新生',
      query: 'id=' + this.goodsId + '&name=' + this.goodsName,
      imageUrl: this.goodsImage || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png'
    };
  },
  methods: {
    goToStory() {
      uni.navigateTo({ url: `/pages/story/story?id=${this.goodsId}&name=${this.goodsName}` });
    },
    
    checkPurchaseStatus() {
      const orders = uni.getStorageSync('ordersList') || [];
      this.hasPurchased = orders.some(order => 
        order.status === 'completed' && 
        order.goodsList && 
        order.goodsList.some(g => g.id == this.goodsId)
      );
    },
    
    showBuyTip() {
      uni.showModal({
        title: '提示',
        content: '购买后可评价该商品',
        confirmText: '去购买',
        success: (res) => { if (res.confirm) this.buyNow(); }
      });
    },
    
    loadGoodsDetail() {
      uni.showLoading({ title: '加载中...' });
      this.loadLocalData();
      uni.hideLoading();
      
      uni.request({
        url: API_BASE_URL + '/goods/detail/' + this.goodsId,
        method: 'GET',
        timeout: 5000,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const goods = res.data.data;
            this.goodsName = goods.name;
            this.price = goods.price;
            this.goodsImage = (goods.image || '').replace('/static', 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static');
            this.description = goods.description || '暂无商品简介';
            this.setArtistByCategory(goods.category, goods.artist);
          }
        }
      });
    },
    
    setArtistByCategory(category, artistName) {
      if (this.goodsName && this.goodsName.includes('松鹤延年')) {
        this.artist = { name: '李慧珍', age: 72, title: '非遗剪纸传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png' };
      } else if (this.goodsName && this.goodsName.includes('盘王印')) {
        this.artist = { name: '盘秀英', age: 65, title: '瑶族刺绣省级传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg' };
      } else if (this.goodsName && this.goodsName.includes('花灯')) {
        this.artist = { name: '陈光明', age: 68, title: '传统花灯制作匠人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg' };
      } else if (category === '剪纸') {
        this.artist = { name: '李慧珍', age: 72, title: '非遗剪纸传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png' };
      } else if (category === '刺绣') {
        this.artist = { name: '盘秀英', age: 65, title: '瑶族刺绣省级传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg' };
      } else if (category === '花灯') {
        this.artist = { name: '陈光明', age: 68, title: '传统花灯制作匠人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg' };
      } else {
        this.artist = { name: artistName || '非遗匠人', age: 60, title: '非遗手艺人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png' };
      }
    },
    
    loadLocalData() {
      const goodsMap = {
        1: { name: '松鹤延年', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png', price: '299', description: '耗时一周精心创作，承载健康长寿的美好祝愿',
          artist: { name: '李慧珍', age: 72, title: '非遗剪纸传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png' } },
        2: { name: '瑶族盘王印', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png', price: '399', description: '瑶族传统刺绣纹样，寓意吉祥平安',
          artist: { name: '盘秀英', age: 65, title: '瑶族刺绣省级传承人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg' } },
        3: { name: '双凤朝阳花灯', image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png', price: '159', description: '传统花灯技艺，节日氛围浓厚',
          artist: { name: '陈光明', age: 68, title: '传统花灯制作匠人', avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg' } }
      };
      const data = goodsMap[this.goodsId];
      if (data) {
        this.goodsName = data.name;
        this.goodsImage = data.image;
        this.price = data.price;
        this.description = data.description;
        this.artist = data.artist;
      }
    },
    
    loadComments() {
      uni.request({
        url: API_BASE_URL + '/review/goods/' + this.goodsId,
        method: 'GET',
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            this.comments = res.data.data.map(item => ({
              id: item.id,
              user: item.userName || '用户',
              time: this.formatTime(item.createTime),
              content: item.content
            }));
          } else {
            this.loadLocalComments();
          }
        },
        fail: () => { this.loadLocalComments(); }
      });
    },
    
    loadLocalComments() {
      this.comments = [
        { id: 1, user: '非遗爱好者', time: '3天前', content: '收到作品非常感动，感受到了非遗的魅力！' },
        { id: 2, user: '文化传承者', time: '5天前', content: '作品很精美，还收到了匠人的语音祝福！' }
      ];
    },
    
    formatTime(time) {
      if (!time) return '刚刚';
      const date = new Date(time);
      const diff = new Date() - date;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      if (days === 0) return '今天';
      if (days === 1) return '昨天';
      if (days < 7) return days + '天前';
      return date.toLocaleDateString();
    },
    
    loadFavoriteStatus() {
      const favoritesList = uni.getStorageSync('favoritesList');
      if (favoritesList && favoritesList.goods) {
        this.isFavorited = favoritesList.goods.some(item => item.goodsId == this.goodsId);
      }
    },
    
    saveFavoriteStatus() {
      let favorites = uni.getStorageSync('favoritesList') || { goods: [], artisan: [], course: [] };
      if (!favorites.goods) favorites.goods = [];
      const index = favorites.goods.findIndex(item => item.goodsId == this.goodsId);
      
      if (this.isFavorited && index === -1) {
        favorites.goods.unshift({
          id: Date.now(), goodsId: this.goodsId, goodsName: this.goodsName,
          name: this.goodsName, artist: this.artist.name, price: this.price,
          image: this.goodsImage, favoriteTime: Date.now()
        });
      } else if (!this.isFavorited && index !== -1) {
        favorites.goods.splice(index, 1);
      }
      uni.setStorageSync('favoritesList', favorites);
      this.updateFavoriteCount();
    },
    
    updateFavoriteCount() {
      const favorites = uni.getStorageSync('favoritesList') || { goods: [], artisan: [], course: [] };
      const count = favorites.goods.length + favorites.artisan.length + favorites.course.length;
      uni.$emit('updateFavoriteCount', { count: count });
    },
    
    loadFollowStatus() {
      let follows = uni.getStorageSync('followArtisans');
      if (!Array.isArray(follows)) follows = [];
      this.isFollowed = follows.includes(this.artist.name);
    },
    
    saveFollowStatus() {
      let follows = uni.getStorageSync('followArtisans');
      if (!Array.isArray(follows)) follows = [];
      if (this.isFollowed && !follows.includes(this.artist.name)) follows.push(this.artist.name);
      else if (!this.isFollowed) {
        const index = follows.indexOf(this.artist.name);
        if (index > -1) follows.splice(index, 1);
      }
      uni.setStorageSync('followArtisans', follows);
    },
    
    toggleFavorite() {
      this.isFavorited = !this.isFavorited;
      this.saveFavoriteStatus();
      uni.showToast({ title: this.isFavorited ? '已收藏' : '已取消收藏', icon: 'success' });
    },
    
    toggleFollow() {
      this.isFollowed = !this.isFollowed;
      this.saveFollowStatus();
      uni.showToast({ title: this.isFollowed ? '已关注' + this.artist.name : '已取消关注', icon: 'success' });
    },
    
    writeComment() {
      if (!this.hasPurchased) {
        this.showBuyTip();
        return;
      }
      this.commentText = '';
      this.showCommentModal = true;
    },
    
    closeModal() { this.showCommentModal = false; this.commentText = ''; },
    
    submitComment() {
      if (!this.commentText.trim()) { uni.showToast({ title: '请输入评价内容', icon: 'none' }); return; }
      this.comments.unshift({ id: Date.now(), user: '我', time: '刚刚', content: this.commentText.trim() });
      this.showCommentModal = false;
      this.commentText = '';
      uni.showToast({ title: '评价成功', icon: 'success' });
    },
    
    addToCart() {
      uni.showToast({ title: '已加入购物车', icon: 'success' });
    },
    
    buyNow() { uni.navigateTo({ url: `/pages/order/confirm?goodsId=${this.goodsId}` }); }
  }
};
</script>

<style scoped>
.container { background: #F8F5F0; min-height: 100vh; padding-bottom: 140rpx; }
.goods-image { width: 100%; height: 500rpx; background-size: cover; background-position: center; position: relative; }
.qr-code-tag { position: absolute; bottom: 30rpx; right: 30rpx; background: rgba(0,0,0,0.6); color: #fff; padding: 12rpx 24rpx; border-radius: 40rpx; font-size: 26rpx; }
.info-card { background: #fff; margin: 20rpx 30rpx; padding: 30rpx; border-radius: 24rpx; }
.title { font-size: 40rpx; font-weight: bold; display: block; margin-bottom: 20rpx; }
.artist-info { display: flex; align-items: center; gap: 16rpx; margin-bottom: 20rpx; padding-bottom: 20rpx; border-bottom: 2rpx solid #F5F0E6; }
.artist-avatar { width: 80rpx; height: 80rpx; background: #E6D5B8; border-radius: 50%; overflow: hidden; flex-shrink: 0; }
.avatar-img { width: 100%; height: 100%; object-fit: cover; }
.artist-detail { flex: 1; }
.artist-name { font-size: 28rpx; font-weight: 600; display: block; color: #2C241A; }
.artist-title { font-size: 22rpx; color: #d4af37; }
.follow-artist { background: #F5F0E6; padding: 12rpx 24rpx; border-radius: 40rpx; font-size: 24rpx; color: #d4af37; }
.follow-artist.followed { background: #E6D5B8; color: #8B7A66; }
.price { font-size: 48rpx; font-weight: bold; color: #d4af37; display: block; }
.desc-card { background: #fff; margin: 0 30rpx 20rpx; border-radius: 24rpx; padding: 30rpx; }
.desc-title { font-size: 28rpx; font-weight: 600; color: #2C241A; display: block; margin-bottom: 16rpx; }
.desc-content { font-size: 26rpx; color: #6B5A48; line-height: 1.6; }
.interaction-section { background: #fff; margin: 0 30rpx 20rpx; border-radius: 24rpx; padding: 30rpx; }
.section-title { font-size: 28rpx; font-weight: 600; color: #2C241A; margin-bottom: 20rpx; }
.comment-item { padding: 20rpx 0; border-bottom: 2rpx solid #F5F0E6; }
.comment-item:last-child { border-bottom: none; }
.comment-header { display: flex; justify-content: space-between; margin-bottom: 12rpx; }
.comment-user { font-size: 26rpx; font-weight: 500; color: #2C241A; }
.comment-time { font-size: 22rpx; color: #999; }
.comment-content { font-size: 26rpx; color: #6B5A48; line-height: 1.4; }
.write-comment { text-align: center; padding: 20rpx; margin-top: 16rpx; background: #F5F0E6; border-radius: 40rpx; font-size: 26rpx; color: #d4af37; }
.write-comment.disabled { background: #F0E8DC; color: #B8A98C; }
.btm-bar { position: fixed; bottom: 0; left: 0; width: 100%; background: #fff; padding: 20rpx 30rpx; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.05); }
.btm-left { display: flex; gap: 50rpx; }
.action-icon { display: flex; flex-direction: column; align-items: center; }
.icon-circle { width: 56rpx; height: 56rpx; display: flex; align-items: center; justify-content: center; margin-bottom: 4rpx; }
.star-icon { font-size: 48rpx; color: #ff9500; }
.share-icon { font-size: 44rpx; color: #8B7A66; }
.action-text { font-size: 22rpx; color: #8B7A66; margin-top: 4rpx; }
.share-button { background: transparent; padding: 0; margin: 0; border: none; }
.share-button::after { border: none; }
.btm-right { display: flex; gap: 20rpx; }
.btn { padding: 20rpx 48rpx; border-radius: 48rpx; font-size: 28rpx; font-weight: 500; }
.cart { background: #FF9500; color: #fff; }
.buy { background: #d4af37; color: #fff; }
.comment-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; z-index: 1000; }
.modal-content { background: #fff; width: 100%; border-radius: 32rpx 32rpx 0 0; padding: 30rpx; animation: slideUp 0.3s ease; }
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 20rpx; border-bottom: 2rpx solid #F5F0E6; margin-bottom: 20rpx; }
.modal-title { font-size: 34rpx; font-weight: bold; color: #2C241A; }
.modal-close { font-size: 44rpx; color: #999; padding: 0 10rpx; }
.modal-input { width: 100%; height: 240rpx; background: #F5F0E6; border-radius: 20rpx; padding: 20rpx; font-size: 28rpx; }
.modal-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 20rpx; }
.word-count { font-size: 24rpx; color: #999; }
.submit-btn { background: #d4af37; color: #fff; padding: 16rpx 48rpx; border-radius: 48rpx; font-size: 28rpx; font-weight: 500; }
</style>