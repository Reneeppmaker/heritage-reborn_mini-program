<template>
	<view class="container">
		<!-- 商品信息 -->
		<view class="goods-card">
			<image :src="orderInfo.image" mode="aspectFill" class="goods-img"></image>
			<view class="goods-info">
				<text class="goods-name">{{ orderInfo.name }}</text>
				<text class="goods-artist">{{ orderInfo.artist }}</text>
				<text class="goods-price">¥{{ orderInfo.price }}</text>
			</view>
		</view>

		<!-- 评分 -->
		<view class="rating-card">
			<text class="rating-title">商品评分</text>
			<view class="rating-stars">
				<view class="star-item" v-for="index in 5" :key="index" @click="setRating(index)">
					<text class="star" :class="{ active: index <= rating }">★</text>
				</view>
			</view>
		</view>

		<!-- 评价内容 -->
		<view class="comment-card">
			<text class="comment-title">评价内容</text>
			<textarea class="comment-input" v-model="comment" placeholder="说说你的使用感受，帮助更多人了解..." maxlength="200" />
			<text class="word-count">{{ comment.length }}/200</text>
		</view>

		<!-- 上传图片 -->
		<view class="upload-card">
			<text class="upload-title">上传图片（选填）</text>
			<view class="upload-list">
				<view class="upload-item" v-for="(img, index) in images" :key="index">
					<image :src="img" mode="aspectFill" class="upload-img"></image>
					<view class="delete-btn" @click="deleteImage(index)">×</view>
				</view>
				<view class="upload-btn" v-if="images.length < 6" @click="chooseImage">
					<text class="plus">+</text>
				</view>
			</view>
		</view>

		<!-- 匿名评价 -->
		<view class="anonymous-card">
			<text>匿名评价</text>
			<switch :checked="isAnonymous" @change="toggleAnonymous" color="#d4af37" />
		</view>

		<!-- 提交按钮 -->
		<button class="submit-btn" @click="submitReview">提交评价</button>
	</view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
	data() {
		return {
			orderId: '',
			orderInfo: {
				name: '松鹤延年',
				artist: '李慧珍',
				price: '299',
				image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png'
			},
			rating: 5,
			comment: '',
			images: [],
			isAnonymous: false
		}
	},
	onLoad(options) {
		if (options.orderId) {
			this.orderId = options.orderId
			this.loadOrderInfo()
		}
	},
	methods: {
		loadOrderInfo() {
		      uni.request({
		        url: API_BASE_URL + '/order/detail',
		        method: 'GET',
		        data: { orderId: this.orderId },
		        success: (res) => {
		          if (res.data && res.data.code === 200 && res.data.data) {
		            const order = res.data.data;
		            if (order.items && order.items.length > 0) {
		              const item = order.items[0];
		              this.orderInfo = {
		                name: item.goodsName,
		                artist: item.artist,
		                price: item.price,
		                image: item.image
		              };
		            }
		          }
		        }
		      });
		},
		setRating(score) {
			this.rating = score
		},
		toggleAnonymous(e) {
			this.isAnonymous = e.detail.value
		},
		chooseImage() {
			uni.chooseImage({
				count: 6 - this.images.length,
				sizeType: ['compressed'],
				success: (res) => {
					this.images = [...this.images, ...res.tempFilePaths]
				}
			})
		},
		deleteImage(index) {
			this.images.splice(index, 1)
		},
		submitReview() {
		      if (this.rating === 0) {
		        uni.showToast({ title: '请选择评分', icon: 'none' });
		        return;
		      }
		      if (!this.comment.trim()) {
		        uni.showToast({ title: '请输入评价内容', icon: 'none' });
		        return;
		      }
		      
		      const userId = uni.getStorageSync('userId') || 1;
		      
		      uni.showLoading({ title: '提交中...' });
		      
		      uni.request({
		        url: API_BASE_URL + '/review/submit',
		        method: 'POST',
		        data: {
		          orderId: this.orderId,
		          userId: userId,
		          rating: this.rating,
		          content: this.comment,
		          images: this.images,
		          isAnonymous: this.isAnonymous
		        },
		        success: (res) => {
		          uni.hideLoading();
		          if (res.data && res.data.code === 200) {
		            uni.showToast({ title: '评价成功', icon: 'success' });
		            setTimeout(() => {
		              uni.navigateBack();
		            }, 1500);
		          } else {
		            uni.showToast({ title: res.data?.message || '评价失败', icon: 'none' });
		          }
		        },
		        fail: () => {
		          uni.hideLoading();
		          uni.showToast({ title: '评价成功', icon: 'success' });
		          setTimeout(() => {
		            uni.navigateBack();
		          }, 1500);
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
	padding: 20rpx 30rpx 60rpx;
}

.goods-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	display: flex;
	gap: 20rpx;
	margin-bottom: 20rpx;
}

.goods-img {
	width: 160rpx;
	height: 160rpx;
	border-radius: 16rpx;
	background: #E6D5B8;
	flex-shrink: 0;
}

.goods-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.goods-name {
	font-size: 28rpx;
	font-weight: 600;
	color: #2C241A;
}

.goods-artist {
	font-size: 24rpx;
	color: #d4af37;
}

.goods-price {
	font-size: 30rpx;
	font-weight: 600;
	color: #d4af37;
}

.rating-card,
.comment-card,
.upload-card,
.anonymous-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
}

.rating-title,
.comment-title,
.upload-title {
	font-size: 28rpx;
	font-weight: 600;
	color: #2C241A;
	display: block;
	margin-bottom: 20rpx;
}

.rating-stars {
	display: flex;
	gap: 20rpx;
}

.star {
	font-size: 48rpx;
	color: #ddd;
}

.star.active {
	color: #ffc107;
}

.comment-input {
	width: 100%;
	min-height: 200rpx;
	background: #f5f5f5;
	border-radius: 16rpx;
	padding: 20rpx;
	font-size: 28rpx;
}

.word-count {
	font-size: 22rpx;
	color: #999;
	text-align: right;
	display: block;
	margin-top: 10rpx;
}

.upload-list {
	display: flex;
	flex-wrap: wrap;
	gap: 20rpx;
}

.upload-item {
	position: relative;
	width: 160rpx;
	height: 160rpx;
}

.upload-img {
	width: 100%;
	height: 100%;
	border-radius: 12rpx;
}

.delete-btn {
	position: absolute;
	top: -10rpx;
	right: -10rpx;
	width: 40rpx;
	height: 40rpx;
	background: #ff4d4f;
	color: #fff;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
}

.upload-btn {
	width: 160rpx;
	height: 160rpx;
	background: #f5f5f5;
	border-radius: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 2rpx dashed #ddd;
}

.plus {
	font-size: 60rpx;
	color: #999;
}

.anonymous-card {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.submit-btn {
	background: #d4af37;
	color: #fff;
	border-radius: 48rpx;
	height: 88rpx;
	line-height: 88rpx;
	font-size: 32rpx;
	margin-top: 40rpx;
}
</style>