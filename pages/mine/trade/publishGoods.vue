<template>
	<view class="container">
		<!-- 商品图片 -->
		<view class="form-item">
			<view class="item-label">商品图片 <text class="required">*</text></view>
			<view class="upload-list">
				<view class="upload-item" v-for="(img, index) in formData.images" :key="index">
					<image :src="img" mode="aspectFill" class="upload-img"></image>
					<view class="delete-btn" @click="deleteImage(index)">×</view>
				</view>
				<view class="upload-btn" v-if="formData.images.length < 6" @click="chooseImage">
					<text class="plus">+</text>
					<text class="upload-text">上传图片</text>
				</view>
			</view>
		</view>

		<!-- 商品名称 -->
		<view class="form-item">
			<view class="item-label">商品名称 <text class="required">*</text></view>
			<input class="input-box" type="text" v-model="formData.name" placeholder="请输入商品名称" />
		</view>

		<!-- 商品类别 -->
		<view class="form-item">
			<view class="item-label">商品类别 <text class="required">*</text></view>
			<picker :value="categoryIndex" :range="categoryList" range-key="text" @change="onCategoryChange">
				<view class="input-box picker-box">
					<text>{{ formData.category ? getCategoryText(formData.category) : '请选择商品类别' }}</text>
					<text class="arrow">＞</text>
				</view>
			</picker>
		</view>

		<!-- 价格 -->
		<view class="form-item">
			<view class="item-label">商品价格 <text class="required">*</text></view>
			<view class="input-with-prefix">
				<text class="prefix">¥</text>
				<input class="input-box" type="digit" v-model="formData.price" placeholder="请输入价格" />
			</view>
		</view>

		<!-- 库存 -->
		<view class="form-item">
			<view class="item-label">库存数量 <text class="required">*</text></view>
			<input class="input-box" type="number" v-model="formData.stock" placeholder="请输入库存数量" />
		</view>

		<!-- 商品描述 -->
		<view class="form-item">
			<view class="item-label">商品描述 <text class="required">*</text></view>
			<textarea class="textarea-box" v-model="formData.description" placeholder="请详细描述您的商品" maxlength="500" />
		</view>

		<!-- 非遗技艺 -->
		<view class="form-item">
			<view class="item-label">非遗技艺</view>
			<input class="input-box" type="text" v-model="formData.skill" placeholder="如：剪纸、刺绣等" />
		</view>

		<!-- 底部按钮 -->
		<view class="footer">
			<button class="submit-btn" @click="submitGoods">立即发布</button>
		</view>
	</view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
	data() {
		return {
			categoryIndex: 0,
			formData: {
				images: [],
				name: '',
				category: '',
				price: '',
				stock: '',
				description: '',
				skill: ''
			},
			categoryList: [
				{ value: 'papercut', text: '剪纸' },
				{ value: 'embroidery', text: '刺绣' },
				{ value: 'lantern', text: '花灯' },
				{ value: 'dance', text: '舞蹈道具' },
				{ value: 'other', text: '其他' }
			]
		}
	},
	methods: {
		// 获取分类显示文本
		getCategoryText(value) {
			const item = this.categoryList.find(c => c.value === value)
			return item ? item.text : value
		},
		// 分类选择
		onCategoryChange(e) {
			this.categoryIndex = e.detail.value
			this.formData.category = this.categoryList[e.detail.value].value
		},
		// 选择图片
		chooseImage() {
			uni.chooseImage({
				count: 6 - this.formData.images.length,
				sizeType: ['compressed'],
				success: (res) => {
					this.formData.images = [...this.formData.images, ...res.tempFilePaths]
				}
			})
		},
		// 删除图片
		deleteImage(index) {
			this.formData.images.splice(index, 1)
		},
		// 提交商品
		submitGoods() {
			// 手动表单验证
			if (!this.formData.images.length) {
				return uni.showToast({ title: '请上传商品图片', icon: 'none' });
			}
			if (!this.formData.name.trim()) {
				return uni.showToast({ title: '请输入商品名称', icon: 'none' });
			}
			if (!this.formData.category) {
				return uni.showToast({ title: '请选择商品类别', icon: 'none' });
			}
			if (!this.formData.price.trim()) {
				return uni.showToast({ title: '请输入商品价格', icon: 'none' });
			}
			if (!this.formData.stock.trim()) {
				return uni.showToast({ title: '请输入库存数量', icon: 'none' });
			}
			if (!this.formData.description.trim()) {
				return uni.showToast({ title: '请输入商品描述', icon: 'none' });
			}

			// 分类映射
			const categoryMap = {
				papercut: '剪纸',
				embroidery: '刺绣',
				lantern: '花灯',
				dance: '舞蹈道具',
				other: '其他'
			};

			// 获取用户信息
			const userInfo = uni.getStorageSync('userInfo') || { nickname: '非遗爱好者', id: 1 };
			const userId = userInfo.id || uni.getStorageSync('userId') || 1;

			uni.showLoading({ title: '发布中...' });

			// 构建商品数据
			const goodsData = {
				userId: userId,
				name: this.formData.name,
				category: categoryMap[this.formData.category],
				price: parseFloat(this.formData.price),
				stock: parseInt(this.formData.stock),
				description: this.formData.description,
				skill: this.formData.skill,
				images: this.formData.images,
				image: this.formData.images[0],
				artist: userInfo.nickname,
				artistTitle: '非遗手艺人'
			};

			// 发送到后端
			uni.request({
				url: API_BASE_URL + '/goods/publish',
				method: 'POST',
				data: goodsData,
				timeout: 10000,
				success: (res) => {
					uni.hideLoading();
					if (res.data && res.data.code === 200) {
						uni.showToast({ title: '发布成功', icon: 'success' });
						// 同步保存到本地
						const newGoods = {
							id: res.data.data?.id || Date.now(),
							...goodsData,
							status: 'on_sale',
							statusText: '销售中',
							createTime: new Date().toLocaleString()
						};
						let myGoods = uni.getStorageSync('myGoods') || [];
						myGoods.unshift(newGoods);
						uni.setStorageSync('myGoods', myGoods);
            
						setTimeout(() => {
							uni.navigateBack();
						}, 1500);
					} else {
					uni.showToast({ title: res.data?.message || '发布失败', icon: 'none' });
					// 发布失败，保存到本地
					this.saveToLocal(categoryMap, userInfo);
					}
				},
				fail: (err) => {
					uni.hideLoading();
					console.log('请求后端失败，保存到本地', err);
					uni.showToast({ title: '已保存到本地', icon: 'success' });
					this.saveToLocal(categoryMap, userInfo);
					setTimeout(() => {
						uni.navigateBack();
					}, 1500);
				}
			});
		},
		saveToLocal(categoryMap, userInfo) {
		      const newGoods = {
		        id: Date.now(),
		        name: this.formData.name,
		        category: categoryMap[this.formData.category],
		        categoryValue: this.formData.category,
		        price: this.formData.price,
		        stock: this.formData.stock,
		        description: this.formData.description,
		        skill: this.formData.skill,
		        images: this.formData.images,
		        image: this.formData.images[0],
		        artist: userInfo.nickname,
		        artistTitle: '非遗手艺人',
		        isUserGoods: true,
		        status: 'on_sale',
		        statusText: '销售中',
		        createTime: new Date().toLocaleString()
		      };
		      
		      let myGoods = uni.getStorageSync('myGoods') || [];
		      myGoods.unshift(newGoods);
		      uni.setStorageSync('myGoods', myGoods);
		}
	}
}
</script>

<style scoped>
.container {
	min-height: 100vh;
	background: #F8F5F0;
	padding: 30rpx;
	padding-bottom: 150rpx;
}

.form-item {
	margin-bottom: 30rpx;
}

.item-label {
	font-size: 30rpx;
	color: #2C241A;
	margin-bottom: 16rpx;
	font-weight: 500;
}

.required {
	color: #ff4d4f;
}

.input-box {
	width: 100%;
	height: 80rpx;
	background: #fff;
	border-radius: 12rpx;
	padding: 0 24rpx;
	font-size: 28rpx;
	color: #2C241A;
	border: 2rpx solid #E6D5B8;
	box-sizing: border-box;
}

.picker-box {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.arrow {
	font-size: 32rpx;
	color: #999;
}

.input-with-prefix {
	position: relative;
}

.prefix {
	position: absolute;
	left: 24rpx;
	top: 50%;
	transform: translateY(-50%);
	font-size: 28rpx;
	font-weight: 600;
	color: #d4af37;
	z-index: 1;
}

.input-with-prefix .input-box {
	padding-left: 60rpx;
}

.textarea-box {
	width: 100%;
	min-height: 200rpx;
	background: #fff;
	border-radius: 12rpx;
	padding: 24rpx;
	font-size: 28rpx;
	color: #2C241A;
	border: 2rpx solid #E6D5B8;
	box-sizing: border-box;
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
	background: #E6D5B8;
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
	flex-direction: column;
	align-items: center;
	justify-content: center;
	border: 2rpx dashed #ddd;
}

.plus {
	font-size: 48rpx;
	color: #999;
}

.upload-text {
	font-size: 22rpx;
	color: #999;
	margin-top: 8rpx;
}

.footer {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 20rpx 30rpx;
	background: #fff;
	box-shadow: 0 -4rpx 16rpx rgba(0,0,0,0.04);
}

.submit-btn {
	width: 100%;
	height: 88rpx;
	line-height: 88rpx;
	border-radius: 48rpx;
	font-size: 32rpx;
	background: #d4af37;
	color: #fff;
	margin: 0;
	border: none;
}
</style>