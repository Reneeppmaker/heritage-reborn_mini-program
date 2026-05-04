<template>
	<view class="container">
		<uni-forms ref="form" :modelValue="formData" :rules="rules">
			<uni-forms-item label="商品图片" name="images" required>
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
			</uni-forms-item>

			<uni-forms-item label="商品名称" name="name" required>
				<uni-easyinput type="text" v-model="formData.name" placeholder="请输入商品名称" />
			</uni-forms-item>

			<uni-forms-item label="商品类别" name="category" required>
				<uni-data-select v-model="formData.category" :localdata="categoryList" placeholder="请选择商品类别" />
			</uni-forms-item>

			<uni-forms-item label="商品价格" name="price" required>
				<uni-easyinput type="digit" v-model="formData.price" placeholder="请输入价格">
					<template v-slot:left>
						<text class="price-prefix">¥</text>
					</template>
				</uni-easyinput>
			</uni-forms-item>

			<uni-forms-item label="库存数量" name="stock" required>
				<uni-easyinput type="number" v-model="formData.stock" placeholder="请输入库存数量" />
			</uni-forms-item>

			<uni-forms-item label="商品状态" name="status">
				<uni-data-select v-model="formData.status" :localdata="statusList" />
			</uni-forms-item>

			<uni-forms-item label="商品描述" name="description" required>
				<uni-easyinput type="textarea" v-model="formData.description" placeholder="请详细描述您的商品" :autoHeight="true" :maxlength="500" />
			</uni-forms-item>

			<uni-forms-item label="非遗技艺" name="skill">
				<uni-easyinput type="text" v-model="formData.skill" placeholder="如：剪纸、刺绣等" />
			</uni-forms-item>

			<uni-forms-item label="制作年份" name="year">
				<uni-datetime-picker type="date" v-model="formData.year" placeholder="请选择制作年份" />
			</uni-forms-item>
		</uni-forms>

		<view class="footer">
			<button class="cancel-btn" @click="deleteGoods">删除商品</button>
			<button class="submit-btn" @click="submitGoods">保存修改</button>
		</view>
	</view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
	data() {
		return {
			editGoodsId: null,
			formData: {
				images: [],
				name: '',
				category: '',
				price: '',
				stock: '',
				status: 'on_sale',
				description: '',
				skill: '',
				year: ''
			},
			categoryList: [
				{ value: 'papercut', text: '剪纸' },
				{ value: 'embroidery', text: '刺绣' },
				{ value: 'lantern', text: '花灯' },
				{ value: 'dance', text: '舞蹈道具' },
				{ value: 'other', text: '其他' }
			],
			statusList: [
				{ value: 'on_sale', text: '销售中' },
				{ value: 'off_sale', text: '已下架' }
			],
			rules: {
				images: { rules: [{ required: true, errorMessage: '请上传商品图片' }] },
				name: { rules: [{ required: true, errorMessage: '请输入商品名称' }] },
				category: { rules: [{ required: true, errorMessage: '请选择商品类别' }] },
				price: { rules: [{ required: true, errorMessage: '请输入商品价格' }] },
				stock: { rules: [{ required: true, errorMessage: '请输入库存数量' }] },
				description: { rules: [{ required: true, errorMessage: '请输入商品描述' }] }
			}
		}
	},
	onLoad(options) {
		if (options.id) {
			this.editGoodsId = options.id
			this.loadGoodsInfo()
		}
	},
	methods: {
		loadGoodsInfo() {
			const userId = uni.getStorageSync('userId') || 1;
			
			// 先从后端获取
			uni.request({
				url: API_BASE_URL + '/goods/detail',
				method: 'GET',
				data: { id: this.editGoodsId, userId },
				timeout: 5000,
				success: (res) => {
					if (res.data && res.data.code === 200 && res.data.data) {
						const goods = res.data.data;
						const categoryReverseMap = {
							'剪纸': 'papercut',
							'刺绣': 'embroidery',
							'花灯': 'lantern',
							'舞蹈道具': 'dance',
							'其他': 'other'
						};
						this.formData = {
							images: goods.images || [goods.image],
							name: goods.name,
							category: categoryReverseMap[goods.category] || 'other',
							price: goods.price,
							stock: goods.stock || '',
							status: goods.status || 'on_sale',
							description: goods.description,
							skill: goods.skill || '',
							year: goods.year || ''
						};
					} else {
						this.loadGoodsFromLocal();
					}
				},
				fail: () => {
					this.loadGoodsFromLocal();
				}
			});
		},
		// 从本地加载（备用）
		loadGoodsFromLocal() {
			const myGoods = uni.getStorageSync('myGoods') || [];
			const goods = myGoods.find(item => item.id == this.editGoodsId);
			if (goods) {
				const categoryReverseMap = {
					'剪纸': 'papercut',
					'刺绣': 'embroidery',
					'花灯': 'lantern',
					'舞蹈道具': 'dance',
					'其他': 'other'
				};
				this.formData = {
					images: goods.images || [goods.image],
					name: goods.name,
					category: categoryReverseMap[goods.category] || 'other',
					price: goods.price,
					stock: goods.stock || '',
					status: goods.status || 'on_sale',
					description: goods.description,
					skill: goods.skill || '',
					year: goods.year || ''
				};
			}
		},
		
		chooseImage() {
			uni.chooseImage({
				count: 6 - this.formData.images.length,
				sizeType: ['compressed'],
				success: (res) => {
					this.formData.images = [...this.formData.images, ...res.tempFilePaths]
				}
			})
		},
		chooseImage() {
			uni.chooseImage({
				count: 6 - this.formData.images.length,
				sizeType: ['compressed'],
				success: (res) => {
					this.formData.images = [...this.formData.images, ...res.tempFilePaths]
				}
			})
		},
		deleteImage(index) {
			this.formData.images.splice(index, 1)
		},
		async submitGoods() {
			const valid = await this.$refs.form.validate()
			if (!valid) return

			const categoryMap = {
				papercut: '剪纸',
				embroidery: '刺绣',
				lantern: '花灯',
				dance: '舞蹈道具',
				other: '其他'
			}

			const userId = uni.getStorageSync('userId') || 1;
			
			uni.showLoading({ title: '保存中...' });
			
			// 先尝试保存到后端
			uni.request({
				url: API_BASE_URL + '/goods/update',
				method: 'POST',
				data: {
					id: this.editGoodsId,
					userId: userId,
					name: this.formData.name,
					category: categoryMap[this.formData.category],
					price: this.formData.price,
					stock: this.formData.stock,
					status: this.formData.status,
					description: this.formData.description,
					skill: this.formData.skill,
					year: this.formData.year,
					images: this.formData.images,
					image: this.formData.images[0]
				},
				timeout: 10000,
				success: (res) => {
					uni.hideLoading();
					if (res.data && res.data.code === 200) {
						// 后端保存成功，同步更新本地
						this.saveToLocal(categoryMap);
						uni.showToast({ title: '保存成功', icon: 'success' });
						setTimeout(() => {
							uni.navigateBack();
						}, 1500);
					} else {
						// 后端返回失败，保存到本地
						this.saveToLocal(categoryMap);
						uni.showToast({ title: res.data?.message || '保存成功（本地）', icon: 'success' });
						setTimeout(() => {
							uni.navigateBack();
						}, 1500);
					}
				},
				fail: () => {
					uni.hideLoading();
					// 后端请求失败，保存到本地
					this.saveToLocal(categoryMap);
					uni.showToast({ title: '保存成功', icon: 'success' });
					setTimeout(() => {
						uni.navigateBack();
					}, 1500);
				}
			});
		},
		// 保存到本地存储
		saveToLocal(categoryMap) {
			let myGoods = uni.getStorageSync('myGoods') || [];
			const index = myGoods.findIndex(item => item.id == this.editGoodsId);
			if (index !== -1) {
				myGoods[index] = {
					...myGoods[index],
					name: this.formData.name,
					category: categoryMap[this.formData.category],
					price: this.formData.price,
					stock: this.formData.stock,
					status: this.formData.status,
					description: this.formData.description,
					skill: this.formData.skill,
					year: this.formData.year,
					images: this.formData.images,
					image: this.formData.images[0],
					statusText: this.formData.status === 'on_sale' ? '销售中' : '已下架',
					shortStory: this.formData.description.substring(0, 50),
				};
				uni.setStorageSync('myGoods', myGoods);
			}
		},
		
		deleteGoods() {
			uni.showModal({
				title: '提示',
				content: '确定要删除该商品吗？删除后不可恢复',
				success: (res) => {
					if (res.confirm) {
						uni.showLoading({ title: '删除中...' });
						
						const userId = uni.getStorageSync('userId') || 1;
						
						// 先尝试从后端删除
						uni.request({
							url: API_BASE_URL + '/goods/delete',
							method: 'POST',
							data: { id: this.editGoodsId, userId },
							timeout: 5000,
							success: (res) => {
								uni.hideLoading();
								// 无论后端是否成功，都删除本地数据
								this.deleteFromLocal();
								if (res.data && res.data.code === 200) {
									uni.showToast({ title: '删除成功', icon: 'success' });
								} else {
									uni.showToast({ title: '删除成功', icon: 'success' });
								}
								setTimeout(() => {
									uni.navigateBack();
								}, 1500);
							},
							fail: () => {
								uni.hideLoading();
								// 后端请求失败，只删除本地数据
								this.deleteFromLocal();
								uni.showToast({ title: '删除成功', icon: 'success' });
								setTimeout(() => {
									uni.navigateBack();
								}, 1500);
							}
						});
					}
				}
			});
		},
		// 从本地删除
		deleteFromLocal() {
			let myGoods = uni.getStorageSync('myGoods') || [];
			myGoods = myGoods.filter(item => item.id != this.editGoodsId);
			uni.setStorageSync('myGoods', myGoods);
		},
		deleteGoods() {
			uni.showModal({
				title: '提示',
				content: '确定要删除该商品吗？删除后不可恢复',
				success: (res) => {
					if (res.confirm) {
						let myGoods = uni.getStorageSync('myGoods') || []
						myGoods = myGoods.filter(item => item.id != this.editGoodsId)
						uni.setStorageSync('myGoods', myGoods)
						uni.showToast({ title: '删除成功', icon: 'success' })
						setTimeout(() => {
							uni.navigateBack()
						}, 1500)
					}
				}
			})
		}
	}
}
</script>

<style scoped>
.container {
	min-height: 100vh;
	background: #F8F5F0;
	padding: 20rpx 30rpx 120rpx;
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
.price-prefix {
	font-size: 28rpx;
	font-weight: 600;
	color: #d4af37;
	margin-right: 8rpx;
}
.footer {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 20rpx 30rpx;
	background: #fff;
	display: flex;
	gap: 20rpx;
	box-shadow: 0 -4rpx 16rpx rgba(0,0,0,0.04);
}
.footer button {
	flex: 1;
	height: 88rpx;
	line-height: 88rpx;
	border-radius: 48rpx;
	font-size: 32rpx;
	margin: 0;
}
.cancel-btn {
	background: #f5f5f5;
	color: #ff4d4f;
	border: 2rpx solid #ff4d4f;
}
.submit-btn {
	background: #d4af37;
	color: #fff;
}
</style>