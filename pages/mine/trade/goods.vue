<template>
	<view class="container">
		<!-- 空状态 -->
		<view class="empty-state" v-if="!myGoods.length">
			<view class="empty-icon">🎨</view>
			<text class="empty-title">暂无商品</text>
			<text class="empty-desc">来发布您的第一个非遗作品吧</text>
			<button class="publish-btn" @click="goPublish">+ 发布商品</button>
		</view>

		<!-- 商品列表 -->
		<view class="goods-list" v-else>
			<view class="goods-item" v-for="item in myGoods" :key="item.id">
				<view class="goods-img">
					<image :src="item.image" mode="aspectFill"></image>
				</view>
				<view class="goods-info">
					<text class="goods-name">{{ item.name }}</text>
					<text class="goods-category">{{ item.category }} · {{ item.statusText }}</text>
					<text class="goods-price">¥{{ item.price }}</text>
				</view>
				<view class="goods-action">
					<button class="edit-btn" @click="goEdit(item.id)">编辑</button>
					<button class="delete-btn" @click="deleteGoods(item.id)">删除</button>
				</view>
			</view>
		</view>

		<!-- 悬浮发布按钮 -->
		<view class="float-btn" @click="goPublish">
			<text>+ 发布</text>
		</view>
	</view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
	data() {
		return {
			myGoods: []
		}
	},
	onShow() {
		// 每次页面显示都刷新商品列表
		this.loadGoods()
	},
	methods: {
		loadGoods() {
		      const userId = uni.getStorageSync('userId') || 1;
		      uni.showLoading({ title: '加载中...' });
		      
		      uni.request({
		        url: API_BASE_URL + '/goods/myList',
		        method: 'GET',
		        data: { userId },
		        timeout: 5000,
		        success: (res) => {
		          uni.hideLoading();
		          if (res.data && res.data.code === 200 && res.data.data) {
		            this.myGoods = res.data.data;
		          } else {
		            this.myGoods = uni.getStorageSync('myGoods') || [];
		          }
		        },
		        fail: (err) => {
		          uni.hideLoading();
		          console.log('请求后端失败，使用本地数据', err);
		          this.myGoods = uni.getStorageSync('myGoods') || [];
		        }
		      });
		},
		goPublish() {
			uni.navigateTo({
				url: '/pages/mine/trade/publishGoods'
			})
		},
		goEdit(id) {
			uni.navigateTo({
				url: `/pages/mine/trade/editGoods?id=${id}`
			})
		},
		deleteGoods(id) {
		    uni.showModal({
		        title: '提示',
		        content: '确定要删除该商品吗？删除后不可恢复',
		        success: (res) => {
		            if (res.confirm) {
						uni.showLoading({ title: '删除中...' });
		            
						uni.request({
							url: API_BASE_URL + '/goods/delete',
							method: 'POST',
							data: { id: id },
							success: (res) => {
								uni.hideLoading();
								if (res.data && res.data.code === 200) {
									// 同步删除本地数据
									let myGoods = uni.getStorageSync('myGoods') || [];
									myGoods = myGoods.filter(item => item.id != id);
									uni.setStorageSync('myGoods', myGoods);
									this.loadGoods();
									uni.showToast({ title: '删除成功', icon: 'success' });
								} 
								else {
									uni.showToast({ title: '删除失败', icon: 'none' });
								}
							},
							fail: () => {
								uni.hideLoading();
								// 请求失败，仅删除本地数据
								let myGoods = uni.getStorageSync('myGoods') || [];
								myGoods = myGoods.filter(item => item.id != id);
								uni.setStorageSync('myGoods', myGoods);
								this.loadGoods();
								uni.showToast({ title: '删除成功', icon: 'success' });
							}
						});
		            }
		        }
			});
		}
	}
}
</script>

<style scoped>
.container {
	min-height: 100vh;
	background: #F8F5F0;
	padding: 30rpx;
}

.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	height: 70vh;
}

.empty-icon {
	font-size: 120rpx;
	margin-bottom: 30rpx;
}

.empty-title {
	font-size: 36rpx;
	font-weight: bold;
	color: #2C241A;
	margin-bottom: 16rpx;
}

.empty-desc {
	font-size: 28rpx;
	color: #999;
	margin-bottom: 40rpx;
}

.publish-btn {
	width: 60%;
	height: 88rpx;
	line-height: 88rpx;
	border-radius: 48rpx;
	font-size: 32rpx;
	background: #d4af37;
	color: #fff;
	margin: 0;
	border: none;
}

.goods-list {
	margin-bottom: 120rpx;
}

.goods-item {
	display: flex;
	align-items: center;
	background: #fff;
	border-radius: 20rpx;
	padding: 24rpx;
	margin-bottom: 20rpx;
	gap: 20rpx;
}

.goods-img {
	width: 160rpx;
	height: 160rpx;
	border-radius: 12rpx;
	overflow: hidden;
	background: #E6D5B8;
}

.goods-img image {
	width: 100%;
	height: 100%;
}

.goods-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.goods-name {
	font-size: 32rpx;
	font-weight: bold;
	color: #2C241A;
}

.goods-category {
	font-size: 24rpx;
	color: #d4af37;
}

.goods-price {
	font-size: 32rpx;
	font-weight: bold;
	color: #d4af37;
}

.goods-action {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.edit-btn {
	background: #d4af37;
	color: #fff;
	border-radius: 20rpx;
	padding: 12rpx 24rpx;
	font-size: 24rpx;
	margin: 0;
	border: none;
}

.delete-btn {
	background: #f5f5f5;
	color: #ff4d4f;
	border-radius: 20rpx;
	padding: 12rpx 24rpx;
	font-size: 24rpx;
	margin: 0;
	border: 1rpx solid #ff4d4f;
}

.float-btn {
	position: fixed;
	bottom: 40rpx;
	right: 30rpx;
	background: #d4af37;
	color: #fff;
	padding: 20rpx 30rpx;
	border-radius: 50rpx;
	font-size: 28rpx;
	font-weight: bold;
	box-shadow: 0 4rpx 16rpx rgba(212, 175, 55, 0.4);
}
</style>