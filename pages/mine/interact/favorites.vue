<template>
  <view class="container">
    <!-- 顶部导航 -->
    <uni-nav-bar left-icon="back" title="我的收藏" @clickLeft="goBack" fixed="true" status-bar="true">
      <view class="nav-right" @click="toggleEditMode" v-if="favoritesList.length > 0">
        <text class="edit-btn">{{ isEditMode ? '完成' : '编辑' }}</text>
      </view>
    </uni-nav-bar>

    <!-- 分类切换 -->
    <scroll-view class="tabs-scroll" scroll-x>
      <view class="tab-item" :class="{ active: currentTab === item.value }" 
            v-for="item in tabs" :key="item.value" 
            @click="switchTab(item.value)">
        <text>{{ item.name }}</text>
        <view class="tab-line" v-if="currentTab === item.value"></view>
      </view>
    </scroll-view>

    <!-- 收藏列表 -->
    <scroll-view class="favorites-list" scroll-y :style="{ height: listHeight + 'px' }" 
                 @scrolltolower="loadMore" v-if="filteredList.length > 0">
      
      <!-- 编辑模式下的批量操作栏 -->
      <view class="batch-bar" v-if="isEditMode">
        <view class="batch-select-all" @click="selectAll">
          <view class="checkbox" :class="{ checked: isAllSelected }">
            <text v-if="isAllSelected">✓</text>
          </view>
          <text>全选</text>
        </view>
        <view class="batch-delete" @click="batchDelete">
          <text>删除</text>
        </view>
      </view>

      <!-- 商品收藏 -->
      <block v-if="currentTab === 'goods'">
        <view class="favorite-item" v-for="item in filteredList" :key="item.id" 
              @click="!isEditMode && goDetail(item)">
          <view class="item-checkbox" v-if="isEditMode" @click.stop="toggleSelect(item)">
            <view class="checkbox" :class="{ checked: item.selected }">
              <text v-if="item.selected">✓</text>
            </view>
          </view>
          <image :src="item.image" mode="aspectFill" class="item-img" @error="onImageError(item)"></image>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-artist">{{ item.artist }}</text>
            <text class="item-price">¥{{ item.price }}</text>
          </view>
          <view class="item-actions" v-if="!isEditMode">
            <view class="action-btn" @click.stop="removeFavorite(item)">
              <text class="icon-heart-filled">❤️</text>
            </view>
          </view>
        </view>
      </block>

      <!-- 匠人收藏 -->
      <block v-if="currentTab === 'artisan'">
        <view class="favorite-item artisan-item" v-for="item in filteredList" :key="item.id"
              @click="!isEditMode && goArtisanDetail(item)">
          <view class="item-checkbox" v-if="isEditMode" @click.stop="toggleSelect(item)">
            <view class="checkbox" :class="{ checked: item.selected }">
              <text v-if="item.selected">✓</text>
            </view>
          </view>
          <view class="artisan-avatar">
            <image :src="item.avatar" mode="aspectFill" class="avatar-img" v-if="item.avatar"></image>
            <text v-else class="avatar-text">{{ item.name.charAt(0) }}</text>
          </view>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-skill">{{ item.skill }}</text>
            <view class="artisan-stats">
              <text class="stat">作品 {{ item.workCount }}</text>
              <text class="stat">粉丝 {{ item.fansCount }}</text>
            </view>
          </view>
          <view class="item-actions" v-if="!isEditMode">
            <view class="action-btn" @click.stop="removeFavorite(item)">
              <text class="icon-heart-filled">❤️</text>
            </view>
          </view>
        </view>
      </block>

      <!-- 课程收藏 -->
      <block v-if="currentTab === 'course'">
        <view class="favorite-item course-item" v-for="item in filteredList" :key="item.id"
              @click="!isEditMode && goCourseDetail(item)">
          <view class="item-checkbox" v-if="isEditMode" @click.stop="toggleSelect(item)">
            <view class="checkbox" :class="{ checked: item.selected }">
              <text v-if="item.selected">✓</text>
            </view>
          </view>
          <image :src="item.image" mode="aspectFill" class="item-img"></image>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-artist">{{ item.artist }}</text>
            <view class="course-progress">
              <view class="progress-bar">
                <view class="progress-fill" :style="{ width: item.progress + '%' }"></view>
              </view>
              <text class="progress-text">{{ item.progress }}%</text>
            </view>
          </view>
          <view class="item-actions" v-if="!isEditMode">
            <view class="action-btn" @click.stop="removeFavorite(item)">
              <text class="icon-heart-filled">❤️</text>
            </view>
          </view>
        </view>
      </block>

      <!-- 加载更多 -->
      <view class="load-more" v-if="hasMore && !loading">
        <text>加载更多...</text>
      </view>
      <view class="no-more" v-if="!hasMore && filteredList.length > 0">
        <text>没有更多了</text>
      </view>
    </scroll-view>

    <!-- 空状态 -->
    <view v-else class="empty-state">
      <text class="empty-icon">❤️</text>
      <text class="empty-title">暂无收藏</text>
      <text class="empty-desc">去逛逛，收藏你喜欢的非遗作品吧</text>
      <button class="go-shop-btn" @click="goShopping">去逛逛</button>
    </view>

    <!-- 底部删除栏（编辑模式下） -->
    <view class="bottom-delete-bar" v-if="isEditMode && selectedCount > 0">
      <button class="delete-btn" @click="batchDelete">删除({{ selectedCount }})</button>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      listHeight: 0,
      currentTab: 'goods',
      isEditMode: false,
      tabs: [
        { name: '商品', value: 'goods' },
        { name: '匠人', value: 'artisan' },
        { name: '课程', value: 'course' }
      ],
      favoritesList: {
        goods: [],
        artisan: [],
        course: []
      },
      userId: null,
      loading: false,
      page: 1,
      pageSize: 20,
      hasMore: true
    }
  },
  computed: {
    filteredList() {
      return this.favoritesList[this.currentTab] || [];
    },
    selectedCount() {
      return this.filteredList.filter(item => item.selected).length;
    },
    isAllSelected() {
      return this.filteredList.length > 0 && this.filteredList.every(item => item.selected);
    }
  },
  onLoad() {
    this.userId = uni.getStorageSync('userId') || 1;
    this.getListHeight();
    this.loadFavorites();
	// 发送收藏数量更新通知
	this.updateFavoriteCount();
  },
  onPullDownRefresh() {
    this.loadFavorites();
    setTimeout(() => {
      uni.stopPullDownRefresh();
    }, 1000);
  },
  methods: {
	// 更新收藏数量
	updateFavoriteCount() {
	  // 计算所有分类的收藏总数
	  let totalCount = 0;
	  if (this.favoritesList) {
	    totalCount = (this.favoritesList.goods?.length || 0) + 
	                 (this.favoritesList.artisan?.length || 0) + 
	                 (this.favoritesList.course?.length || 0);
	  }
	  
	  console.log('计算收藏总数:', totalCount);
	  
	  // 发送全局事件，通知我的页面更新收藏数量
	  uni.$emit('updateFavoriteCount', { count: totalCount });
	  
	  // 保存总数到 userStats
	  const stats = uni.getStorageSync('userStats') || {};
	  stats.favorites = totalCount;
	  uni.setStorageSync('userStats', stats);
	  
	  // 强制刷新当前页面
	  this.$forceUpdate();
	},
	
    getListHeight() {
      const systemInfo = uni.getSystemInfoSync();
      // 减去顶部导航栏高度和分类tab高度
      this.listHeight = systemInfo.windowHeight - 44 - (systemInfo.statusBarHeight || 0) - 80;
    },
    
    goBack() {
      uni.navigateBack();
    },
    
    toggleEditMode() {
      this.isEditMode = !this.isEditMode;
      if (!this.isEditMode) {
        // 退出编辑模式时清除选中状态
        this.clearSelection();
      }
    },
    
    clearSelection() {
      Object.keys(this.favoritesList).forEach(key => {
        this.favoritesList[key].forEach(item => {
          item.selected = false;
        });
      });
    },
    
    toggleSelect(item) {
      item.selected = !item.selected;
    },
    
    selectAll() {
      const newStatus = !this.isAllSelected;
      this.filteredList.forEach(item => {
        item.selected = newStatus;
      });
    },
    
    switchTab(tab) {
      this.currentTab = tab;
      this.isEditMode = false;
      this.page = 1;
      this.hasMore = true;
      this.loadFavorites();
    },
    
    // 加载收藏列表
    loadFavorites() {
      this.loading = true;
      uni.showLoading({ title: '加载中...' });
      
      const userId = uni.getStorageSync('userId') || 1;
      
      uni.request({
        url: API_BASE_URL + '/favorite/list',
        method: 'GET',
        data: { userId },
        header: {
          'Authorization': uni.getStorageSync('token') || ''
        },
        timeout: 5000,
        success: (res) => {
          uni.hideLoading();
          this.loading = false;
          
          if (res.data && res.data.code === 200 && res.data.data) {
            // 处理返回的数据
            this.favoritesList = {
              goods: this.formatFavorites(res.data.data.goods || [], 'goods'),
              artisan: this.formatFavorites(res.data.data.artisan || [], 'artisan'),
              course: this.formatFavorites(res.data.data.course || [], 'course')
            };
            // 更新收藏数量
            this.updateFavoriteCount();
          } else {
            // 后端返回失败，使用本地数据
            this.loadLocalFavorites();
          }
        },
        fail: (err) => {
          uni.hideLoading();
          this.loading = false;
          console.log('请求后端失败，使用本地数据', err);
          this.loadLocalFavorites();
          uni.showToast({ title: '使用本地数据', icon: 'none' });
        }
      });
    },
	
	 // 添加收藏（从商品详情页调用时）
    addFavorite(item) {
      const userId = uni.getStorageSync('userId') || 1;
      
      uni.request({
        url: API_BASE_URL + '/favorite/add',
        method: 'POST',
        data: {
          userId: userId,
          goodsId: item.id,
          goodsName: item.name,
          artist: item.artist,
          price: item.price,
          image: item.image
        },
        success: (res) => {
          if (res.data && res.data.code === 200) {
            // 添加到本地列表
            const newItem = {
              id: item.id,
              type: 'goods',
              goodsId: item.id,
              name: item.name,
              artist: item.artist,
              price: item.price,
              image: item.image,
              selected: false
            };
            this.favoritesList.goods.unshift(newItem);
            this.updateFavoriteCount();  // 更新数量
            uni.showToast({ title: '收藏成功', icon: 'success' });
          }
        },
        fail: () => {
          const newItem = {
            id: item.id,
            type: 'goods',
            goodsId: item.id,
            name: item.name,
            artist: item.artist,
            price: item.price,
            image: item.image,
            selected: false
          };
          this.favoritesList.goods.unshift(newItem);
          this.updateFavoriteCount();  // 更新数量
          uni.showToast({ title: '收藏成功', icon: 'success' });
        }
      });
    },
    
    formatFavorites(list, type) {
      if (type === 'goods') {
        return list.map(item => ({
          id: item.goodsId || item.id,  // 修改：优先使用 goodsId 作为商品ID
          favoriteId: item.id,          // 新增：收藏记录ID
          type: 'goods',
          goodsId: item.goodsId || item.id,  // 确保 goodsId 存在
          name: item.goodsName,
          artist: item.artist || '非遗匠人', 
          price: item.price || '0',
          image: item.image || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png',
          selected: false
        }));
      } else if (type === 'artisan') {
        return list.map(item => ({
          id: item.artisanId || item.id,
          favoriteId: item.id,
          type: 'artisan',
          artisanId: item.artisanId,
          name: item.artisanName,
          skill: item.skill,
          avatar: item.avatar,
          workCount: item.workCount || 0,
          fansCount: item.fansCount || 0,
          selected: false
        }));
      } else {
        return list.map(item => ({
          id: item.courseId || item.id,
          favoriteId: item.id,
          type: 'course',
          courseId: item.courseId,
          name: item.courseName,
          artist: item.artist,
          image: item.image,
          progress: item.progress || 0,
          selected: false
        }));
      }
    },
    
	onImageError(item) {
	  console.log('图片加载失败:', item.image);
	  // 设置默认图片
	  item.image = 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png';
	  this.$forceUpdate();
	},
	
    // 本地备用数据
    loadLocalFavorites() {
      // 先从本地存储读取已有的收藏数据
      const savedFavorites = uni.getStorageSync('favoritesList');
      
      console.log('读取本地收藏数据:', savedFavorites);
      
      if (savedFavorites && savedFavorites.goods) {
        // 如果本地有数据，直接使用，不覆盖
        this.favoritesList = savedFavorites;
        console.log('使用本地收藏数据，商品数量:', this.favoritesList.goods.length);
      } else {
        // 完全没有本地数据时才初始化空列表
        this.favoritesList = { goods: [], artisan: [], course: [] };
        console.log('初始化空收藏列表');
      }
      
      // 更新收藏数量
      let totalCount = (this.favoritesList.goods?.length || 0) + 
                       (this.favoritesList.artisan?.length || 0) + 
                       (this.favoritesList.course?.length || 0);
      uni.$emit('updateFavoriteCount', { count: totalCount });
    },
	
	getDefaultGoodsData(name) {
	  const goodsMap = {
	    '松鹤延年': { image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png', price: '299', artist: '李慧珍' },
	    '瑶族盘王印': { image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png', price: '399', artist: '盘秀英' },
	    '双凤朝阳花灯': { image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png', price: '159', artist: '陈光明' }
	  };
	  return goodsMap[name] || { image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png', price: '199', artist: '非遗匠人' };
	},
    
    loadMore() {
      if (this.hasMore && !this.loading) {
        this.page++;
        this.loadFavorites();
      }
    },
    
    // 取消收藏
    removeFavorite(item) {
      uni.showModal({
        title: '提示',
        content: `确定要取消收藏「${item.name}」吗？`,
        confirmColor: '#d4af37',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '取消中...' });
            
            const userId = uni.getStorageSync('userId') || 1;
            const goodsId = item.goodsId || item.id;
            
            uni.request({
              url: API_BASE_URL + '/favorite/delete',
              method: 'POST',
              data: {
                userId: userId,
                goodsId: goodsId,
                favoriteId: item.favoriteId
              },
              header: {
                'Authorization': uni.getStorageSync('token') || ''
              },
              success: (res) => {
                uni.hideLoading();
                // 无论后端返回什么，都从本地删除
                this.removeLocalFavorite(item);
                uni.showToast({ title: '已取消收藏', icon: 'success' });
              },
              fail: () => {
                uni.hideLoading();
                this.removeLocalFavorite(item);
                uni.showToast({ title: '已取消收藏', icon: 'success' });
              }
            });
          }
        }
      });
    },
    
    // 仅从本地删除
    removeLocalFavorite(item) {
      const goodsId = item.goodsId || item.id;
      const index = this.favoritesList[this.currentTab].findIndex(f => 
        (f.goodsId == goodsId) || (f.id == goodsId)
      );
      if (index !== -1) {
        this.favoritesList[this.currentTab].splice(index, 1);
      }
      
      // 关键：立即保存到本地存储
      uni.setStorageSync('favoritesList', this.favoritesList);
      
      // 更新收藏数量并发送通知
      this.updateFavoriteCount();
      
      // 发送刷新事件
      uni.$emit('refreshUserStats');
      
      console.log('取消收藏后，当前收藏列表长度:', this.favoritesList.goods.length);
    },
	
	// 添加购物车
    addToCart(item) {
      const userId = uni.getStorageSync('userId') || 1;
      
      uni.request({
        url: API_BASE_URL + '/cart/add',
        method: 'POST',
        data: {
          userId: userId,
          goodsId: item.id,
          quantity: 1
        },
        success: (res) => {
          if (res.data && res.data.code === 200) {
            uni.showToast({ title: `已添加至购物车`, icon: 'success' });
          } else {
            uni.showToast({ title: `已添加至购物车`, icon: 'success' });
          }
        },
        fail: () => {
          uni.showToast({ title: `已添加至购物车`, icon: 'success' });
        }
      });
    },
	
    removeFromList(item) {
      const index = this.favoritesList[this.currentTab].findIndex(i => i.id === item.id);
      if (index !== -1) {
        this.favoritesList[this.currentTab].splice(index, 1);
        // 保存到本地
        uni.setStorageSync('favorites', this.favoritesList);
      }
    },
    
    // 批量删除
    batchDelete() {
      const selectedItems = this.filteredList.filter(item => item.selected);
      if (selectedItems.length === 0) return;
      
      uni.showModal({
        title: '提示',
        content: `确定要删除这${selectedItems.length}个收藏吗？`,
        success: (res) => {
          if (res.confirm) {
            const ids = selectedItems.map(item => item.id);
            uni.request({
              url: API_BASE_URL + '/favorite/batchRemove',
              method: 'POST',
              data: { ids: ids },
              success: () => {
                this.batchRemoveFromList(selectedItems);
				this.updateFavoriteCount(); 
                uni.showToast({ title: '删除成功', icon: 'success' });
              },
              fail: () => {
                this.batchRemoveFromList(selectedItems);
				this.updateFavoriteCount(); 
                uni.showToast({ title: '删除成功', icon: 'success' });
              }
            });
          }
        }
      });
    },
    
    batchRemoveFromList(selectedItems) {
      const ids = selectedItems.map(item => item.id);
      this.favoritesList[this.currentTab] = this.favoritesList[this.currentTab].filter(
        item => !ids.includes(item.id)
      );
      uni.setStorageSync('favorites', this.favoritesList);
      this.isEditMode = false;
    },
    
    // 跳转页面
    goDetail(item) {
      console.log('跳转商品详情:', item); // 添加日志调试
      // 使用 goodsId 或 id 作为商品ID
      const goodsId = item.goodsId || item.id;
      const goodsName = item.name;
      uni.navigateTo({ 
        url: `/pages/detail/detail?id=${goodsId}&name=${encodeURIComponent(goodsName)}` 
      });
    },
    
    goArtisanDetail(item) {
      uni.navigateTo({ url: `/pages/artisan/detail/detail?id=${item.artisanId}` });
    },
    
    goCourseDetail(item) {
      uni.navigateTo({ url: `/pages/mine/trade/courseDetail?id=${item.courseId}` });
    },
    
    goShopping() {
      uni.switchTab({ url: '/pages/mall/mall' });
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #F8F5F0;
}

.nav-right {
  padding: 0 15px;
  
  .edit-btn {
    font-size: 16px;
    color: #d4af37;
  }
}

/* 分类选项卡 */
.tabs-scroll {
  white-space: nowrap;
  background: #fff;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #F0E8DC;
}

.tab-item {
  display: inline-block;
  padding: 16rpx 32rpx;
  font-size: 28rpx;
  color: #666;
  position: relative;
  
  &.active {
    color: #d4af37;
    font-weight: 600;
  }
}

.tab-line {
  position: absolute;
  bottom: -20rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background: #d4af37;
  border-radius: 2rpx;
}

/* 批量操作栏 */
.batch-bar {
  background: #fff;
  padding: 20rpx 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2rpx solid #F0E8DC;
  
  .batch-select-all {
    display: flex;
    align-items: center;
    gap: 16rpx;
    font-size: 28rpx;
    color: #666;
  }
  
  .batch-delete {
    color: #ff4d4f;
    font-size: 28rpx;
  }
}

/* 收藏列表 */
.favorites-list {
  padding: 20rpx 30rpx;
  padding-bottom: 120rpx;
}

.favorite-item {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
}

.checkbox {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #fff;
  
  &.checked {
    background: #d4af37;
    border-color: #d4af37;
  }
}

.item-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 16rpx;
  background: #E6D5B8;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #2C241A;
}

.item-artist {
  font-size: 22rpx;
  color: #d4af37;
}

.item-price {
  font-size: 28rpx;
  font-weight: 600;
  color: #d4af37;
}

.item-actions {
  flex-shrink: 0;
}

.action-btn {
  padding: 10rpx;
  
  .icon-heart-filled {
    font-size: 40rpx;
  }
}

/* 匠人样式 */
.artisan-item {
  .artisan-avatar {
    width: 100rpx;
    height: 100rpx;
    background: linear-gradient(145deg, #E7DBC0, #CBB786);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    
    .avatar-img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
    }
    
    .avatar-text {
      font-size: 40rpx;
      font-weight: 600;
      color: #4E3622;
    }
  }
  
  .item-skill {
    font-size: 24rpx;
    color: #8B7A66;
  }
  
  .artisan-stats {
    display: flex;
    gap: 24rpx;
    margin-top: 8rpx;
    
    .stat {
      font-size: 22rpx;
      color: #999;
    }
  }
}

/* 课程样式 */
.course-item {
  .course-progress {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-top: 8rpx;
    
    .progress-bar {
      flex: 1;
      background: #F0E8DC;
      border-radius: 10rpx;
      height: 10rpx;
      overflow: hidden;
      
      .progress-fill {
        background: #d4af37;
        border-radius: 10rpx;
        height: 100%;
      }
    }
    
    .progress-text {
      font-size: 22rpx;
      color: #d4af37;
    }
  }
}

/* 加载更多 */
.load-more, .no-more {
  text-align: center;
  padding: 30rpx;
  font-size: 24rpx;
  color: #999;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
  
  .empty-icon {
    font-size: 100rpx;
    margin-bottom: 30rpx;
  }
  
  .empty-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #2C241A;
    margin-bottom: 16rpx;
  }
  
  .empty-desc {
    font-size: 26rpx;
    color: #999;
    margin-bottom: 40rpx;
  }
  
  .go-shop-btn {
    background: #d4af37;
    color: #fff;
    font-size: 28rpx;
    padding: 20rpx 50rpx;
    border-radius: 48rpx;
    width: auto;
    border: none;
  }
}

/* 底部删除栏 */
.bottom-delete-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
  
  .delete-btn {
    width: 100%;
    background: #ff4d4f;
    color: #fff;
    border-radius: 48rpx;
    height: 88rpx;
    line-height: 88rpx;
    font-size: 32rpx;
    border: none;
  }
}
</style>