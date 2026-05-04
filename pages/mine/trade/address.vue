<template>
	<view class="address-container">
		<!-- 顶部导航 -->
		<uni-nav-bar left-icon="back" title="收货地址管理" @clickLeft="goBack" fixed="true" status-bar="true">
			<view class="nav-right" @click="handleAddAddress">
				<text class="add-icon">+</text>
				<text class="add-text">新增</text>
			</view>
		</uni-nav-bar>

		<!-- 地址列表 -->
		<scroll-view class="address-list" scroll-y="true" :style="{ height: listHeight + 'px' }">
			<view v-if="addressList.length > 0">
				<view class="address-item" v-for="(item, index) in addressList" :key="item.id" @click="selectAddress(item)">
					<view class="address-info">
						<view class="user-info">
							<text class="name">{{ item.name }}</text>
							<text class="phone">{{ item.phone }}</text>
							<text class="default-tag" v-if="item.isDefault">默认</text>
						</view>
						<view class="address-detail">
							<text>{{ item.province }}{{ item.city }}{{ item.district }}{{ item.detail }}</text>
						</view>
					</view>
					<view class="address-actions">
						<view class="action-btn" @click.stop="handleEdit(item)">
							<uni-icons type="compose" size="20" color="#999"></uni-icons>
						</view>
						<view class="action-btn" @click.stop="handleDelete(item)">
							<uni-icons type="trash" size="20" color="#999"></uni-icons>
						</view>
					</view>
				</view>
			</view>

			<!-- 空状态 -->
			<view v-else class="empty-state">
				<image src="https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/empty_address.png" mode="aspectFit" class="empty-img" v-if="false"></image>
				<view class="empty-icon">📍</view>
				<text class="empty-text">暂无收货地址</text>
				<button class="add-address-btn" @click="handleAddAddress">新增收货地址</button>
			</view>
		</scroll-view>

		<!-- 新增/编辑弹窗 -->
		<uni-popup ref="addressPopup" type="bottom" :safe-area="false">
			<view class="popup-container">
				<view class="popup-header">
					<text class="popup-title">{{ popupTitle }}</text>
					<uni-icons type="closeempty" size="24" color="#999" @click="closePopup"></uni-icons>
				</view>

				<scroll-view scroll-y="true" class="popup-content">
					<uni-forms ref="addressForm" :modelValue="formData" :rules="rules">
						<uni-forms-item label="收货人" name="name" required>
							<uni-easyinput type="text" v-model="formData.name" placeholder="请输入收货人姓名" />
						</uni-forms-item>

						<uni-forms-item label="手机号" name="phone" required>
							<uni-easyinput type="number" v-model="formData.phone" placeholder="请输入手机号码" maxlength="11" />
						</uni-forms-item>

						<uni-forms-item label="所在地区" name="region" required>
							<uni-data-picker popup-title="选择地区" v-model="formData.region" :localdata="regionData" @change="onRegionChange"
								placeholder="请选择省/市/区">
							</uni-data-picker>
						</uni-forms-item>

						<uni-forms-item label="详细地址" name="detail" required>
							<uni-easyinput type="textarea" v-model="formData.detail" placeholder="请输入详细地址，如街道、门牌号" :autoHeight="true"
								:maxlength="100" />
						</uni-forms-item>

						<uni-forms-item label="设为默认地址">
							<switch :checked="formData.isDefault" @change="onDefaultChange" color="#007AFF" />
						</uni-forms-item>
					</uni-forms>
				</scroll-view>

				<view class="popup-footer">
					<button class="cancel-btn" @click="closePopup">取消</button>
					<button class="confirm-btn" @click="handleSaveAddress">保存</button>
				</view>
			</view>
		</uni-popup>

		<!-- 删除确认弹窗 -->
		<uni-popup ref="deletePopup" type="dialog">
			<uni-popup-dialog type="warn" cancelText="取消" confirmText="删除" title="提示" content="确定要删除该收货地址吗？" @confirm="confirmDelete">
			</uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
	import { API_BASE_URL } from '@/config.js';
	
	export default {
		data() {
			return {
				listHeight: 0,
				addressList: [],
				popupTitle: '新增地址',
				isEdit: false,
				editId: null,
				formData: {
					name: '',
					phone: '',
					region: [],
					province: '',
					city: '',
					district: '',
					detail: '',
					isDefault: false
				},
				rules: {
					name: {
						rules: [{
							required: true,
							errorMessage: '请输入收货人姓名'
						}]
					},
					phone: {
						rules: [{
								required: true,
								errorMessage: '请输入手机号码'
							},
							{
								pattern: /^1[3-9]\d{9}$/,
								errorMessage: '请输入正确的手机号码'
							}
						]
					},
					region: {
						rules: [{
							required: true,
							errorMessage: '请选择所在地区'
						}]
					},
					detail: {
						rules: [{
							required: true,
							errorMessage: '请输入详细地址'
						}]
					}
				},
				regionData: [],
				deleteItem: null
			}
		},
		onLoad(options) {
			this.getListHeight()
			this.loadAddressList()
			this.initRegionData()
			
			// 如果是从购物车页面过来，可能有选中模式
			if (options.selectMode === 'true') {
				this.selectMode = true
			}
		},
		methods: {
			// 获取列表高度
			getListHeight() {
				const systemInfo = uni.getSystemInfoSync()
				this.listHeight = systemInfo.windowHeight - 44 - (systemInfo.statusBarHeight || 0)
			},
			
			// 返回
			goBack() {
				uni.navigateBack()
			},
			
			// 加载地址列表 - 修改为从后端获取
			async loadAddressList() {
				try {
					const userId = uni.getStorageSync('userId') || 1;
					uni.request({
						url: API_BASE_URL + '/address/list',
						method: 'GET',
						data: { userId },
						success: (res) => {
							if (res.data && res.data.code === 200) {
								this.addressList = res.data.data || [];
								// 排序：默认地址在前
								this.addressList.sort((a, b) => {
									if (a.isDefault) return -1;
									if (b.isDefault) return 1;
									return 0;
								});
							} else {
								// 如果后端没有数据，使用本地存储
								const list = uni.getStorageSync('addressList') || [];
								this.addressList = list;
							}
						},
						fail: () => {
							// 请求失败，使用本地数据
							const list = uni.getStorageSync('addressList') || [];
							this.addressList = list;
						}
					});
				} 
				catch (e) {
					console.error('加载地址失败', e);
				}
			},
			
			//保存地址到后端
			async saveAddressList() {
				// 同步到本地存储
				uni.setStorageSync('addressList', this.addressList);
						
				// 同步到后端
				const userId = uni.getStorageSync('userId') || 1;
				uni.request({
					url: API_BASE_URL + '/address/save',
					method: 'POST',
					data: {
						userId,
						addressList: this.addressList
					}
				});
			},
			
			// 初始化地区数据 
			initRegionData() {
				// 可以从后端获取省市区数据
				uni.request({
					url: API_BASE_URL + '/region/list',
					method: 'GET',
					success: (res) => {
						if (res.data && res.data.code === 200 && res.data.data) {
							this.regionData = res.data.data;
						}
					}
				});
			},
			
			// 地区选择变化
			onRegionChange(e) {
				if (e.value && e.value.length >= 3) {
					this.formData.province = e.value[0].label
					this.formData.city = e.value[1].label
					this.formData.district = e.value[2].label
				}
			},
			
			// 默认地址开关变化
			onDefaultChange(e) {
				this.formData.isDefault = e.detail.value
			},
			
			// 新增地址
			handleAddAddress() {
				this.popupTitle = '新增地址'
				this.isEdit = false
				this.editId = null
				this.formData = {
					name: '',
					phone: '',
					region: [],
					province: '',
					city: '',
					district: '',
					detail: '',
					isDefault: false
				}
				this.$refs.addressPopup.open()
			},
			
			// 编辑地址
			handleEdit(item) {
				this.popupTitle = '编辑地址'
				this.isEdit = true
				this.editId = item.id
				this.formData = {
					name: item.name,
					phone: item.phone,
					region: [item.province, item.city, item.district],
					province: item.province,
					city: item.city,
					district: item.district,
					detail: item.detail,
					isDefault: item.isDefault
				}
				this.$refs.addressPopup.open()
			},
			
			// 保存地址
			async handleSaveAddress() {
				// 表单验证
				const valid = await this.$refs.addressForm.validate()
				if (valid !== true) return
				
				const addressData = {
					id: this.isEdit ? this.editId : Date.now().toString(),
					name: this.formData.name,
					phone: this.formData.phone,
					province: this.formData.province,
					city: this.formData.city,
					district: this.formData.district,
					detail: this.formData.detail,
					isDefault: this.formData.isDefault
				}
				
				if (this.isEdit) {
					// 编辑
					const index = this.addressList.findIndex(item => item.id === this.editId)
					if (index !== -1) {
						this.addressList[index] = addressData
					}
				} else {
					// 新增
					this.addressList.push(addressData)
				}
				
				// 如果设为默认地址，需要取消其他默认地址
				if (addressData.isDefault) {
					this.addressList.forEach(item => {
						if (item.id !== addressData.id) {
							item.isDefault = false
						}
					})
				}
				
				this.saveAddressList()
				this.loadAddressList()
				this.closePopup()
				uni.showToast({
					title: this.isEdit ? '修改成功' : '添加成功',
					icon: 'success'
				})
			},
			
			// 删除地址
			handleDelete(item) {
				this.deleteItem = item
				this.$refs.deletePopup.open()
			},
			
			// 确认删除
			confirmDelete() {
				const index = this.addressList.findIndex(item => item.id === this.deleteItem.id)
				if (index !== -1) {
					this.addressList.splice(index, 1)
					this.saveAddressList()
					this.loadAddressList()
					uni.showToast({
						title: '删除成功',
						icon: 'success'
					})
				}
				this.deleteItem = null
			},
			
			// 选择地址
			selectAddress(item) {
				// 如果是从购物车/订单页面过来，需要返回选中的地址
				const pages = getCurrentPages()
				const prevPage = pages[pages.length - 2]
				if (prevPage && prevPage.$vm) {
					prevPage.$vm.selectAddressCallback(item)
				}
				uni.navigateBack()
			},
			
			// 关闭弹窗
			closePopup() {
				this.$refs.addressPopup.close()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.address-container {
		min-height: 100vh;
		background-color: #f5f5f5;
	}

	.nav-right {
		display: flex;
		align-items: center;
		padding: 0 15px;
		
		.add-icon {
			font-size: 20px;
			margin-right: 4px;
		}
		
		.add-text {
			font-size: 16px;
		}
	}

	.address-list {
		padding: 12px;
	}

	.address-item {
		background-color: #fff;
		border-radius: 12px;
		padding: 16px;
		margin-bottom: 12px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
		
		.address-info {
			flex: 1;
			
			.user-info {
				display: flex;
				align-items: center;
				margin-bottom: 8px;
				
				.name {
					font-size: 16px;
					font-weight: 500;
					color: #333;
					margin-right: 12px;
				}
				
				.phone {
					font-size: 14px;
					color: #666;
				}
				
				.default-tag {
					font-size: 11px;
					color: #007AFF;
					background-color: rgba(0, 122, 255, 0.1);
					padding: 2px 8px;
					border-radius: 10px;
					margin-left: 8px;
				}
			}
			
			.address-detail {
				font-size: 14px;
				color: #666;
				line-height: 1.4;
			}
		}
		
		.address-actions {
			display: flex;
			gap: 16px;
			
			.action-btn {
				padding: 8px 4px;
			}
		}
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding-top: 150px;
		
		.empty-icon {
			font-size: 80px;
			margin-bottom: 16px;
		}
		
		.empty-text {
			font-size: 14px;
			color: #999;
			margin-bottom: 24px;
		}
		
		.add-address-btn {
			background-color: #007AFF;
			color: #fff;
			border: none;
			border-radius: 44px;
			padding: 10px 30px;
			font-size: 16px;
		}
	}

	.popup-container {
		background-color: #fff;
		border-radius: 20px 20px 0 0;
		max-height: 80vh;
		display: flex;
		flex-direction: column;
		
		.popup-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 20px;
			border-bottom: 1px solid #eee;
			
			.popup-title {
				font-size: 18px;
				font-weight: 500;
			}
		}
		
		.popup-content {
			flex: 1;
			padding: 20px;
			max-height: 55vh;
		}
		
		.popup-footer {
			display: flex;
			gap: 12px;
			padding: 20px;
			border-top: 1px solid #eee;
			
			button {
				flex: 1;
				height: 44px;
				line-height: 44px;
				border-radius: 44px;
				font-size: 16px;
				
				&.cancel-btn {
					background-color: #f5f5f5;
					color: #666;
				}
				
				&.confirm-btn {
					background-color: #007AFF;
					color: #fff;
				}
			}
		}
	}
</style>