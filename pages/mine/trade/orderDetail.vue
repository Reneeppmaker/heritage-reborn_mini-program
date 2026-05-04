<template>
	<view class="container">
		<!-- 订单状态 -->
		<view class="status-card" :class="getStatusClass(order.status)">
			<view class="status-icon">
				<text class="icon">{{ getStatusIcon(order.status) }}</text>
			</view>
			<view class="status-info">
				<text class="status-text">{{ order.statusText }}</text>
				<text class="status-desc">{{ getStatusDesc(order.status) }}</text>
			</view>
		</view>

		<!-- 收货信息 -->
		<view class="info-card" v-if="order.address">
			<view class="card-title">
				<text>收货信息</text>
			</view>
			<view class="address-info">
				<text class="name">{{ order.address.name }}</text>
				<text class="phone">{{ order.address.phone }}</text>
				<text class="address">{{ order.address.province }}{{ order.address.city }}{{ order.address.district }}{{ order.address.detail }}</text>
			</view>
		</view>

		<!-- 商品列表 -->
		<view class="info-card">
			<view class="card-title">
				<text>商品清单</text>
			</view>
			<view class="goods-list">
				<view class="goods-item" v-for="goods in order.goodsList" :key="goods.id">
					<image :src="goods.image" mode="aspectFill" class="goods-img"></image>
					<view class="goods-info">
						<text class="goods-name">{{ goods.name }}</text>
						<text class="goods-artist">{{ goods.artist }}</text>
						<view class="goods-price">
							<text class="price">¥{{ goods.price }}</text>
							<text class="count">x{{ goods.count }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 订单信息 -->
		<view class="info-card">
			<view class="card-title">
				<text>订单信息</text>
			</view>
			<view class="order-info">
				<view class="info-row">
					<text class="label">订单编号</text>
					<text class="value">{{ order.id }}</text>
				</view>
				<view class="info-row">
					<text class="label">下单时间</text>
					<text class="value">{{ order.createTime }}</text>
				</view>
				<view class="info-row" v-if="order.payTime">
					<text class="label">支付时间</text>
					<text class="value">{{ order.payTime }}</text>
				</view>
				<view class="info-row total-row">
					<text class="label">实付金额</text>
					<text class="value total-price">¥{{ order.totalPrice }}</text>
				</view>
			</view>
		</view>

		<!-- 底部按钮 -->
		<view class="footer-btns" v-if="order.status === 'pending'">
			<button class="btn-cancel" @click="cancelOrder">取消订单</button>
			<button class="btn-pay" @click="payOrder">去支付</button>
		</view>
		<view class="footer-btns" v-else-if="order.status === 'receiving'">
			<button class="btn-confirm" @click="confirmReceive">确认收货</button>
		</view>
	</view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
	data() {
		return {
			orderId: '',
			order: {
				id: '',
				status: 'pending',
				statusText: '待付款',
				totalPrice: '0',
				createTime: '',
				payTime: '',
				shipTime: '',
				goodsList: [],
				address: {},
				logistics: {}
			}
		}
	},
	onLoad(options) {
		if (options.id) {
			this.orderId = options.id
			this.loadOrderDetail()
		}
	},
	methods: {
		loadOrderDetail() {
			uni.showLoading({ title: '加载中...' });
      
			uni.request({
				url: API_BASE_URL + '/order/detail',
				method: 'GET',
				data: { orderId: this.orderId },
				timeout: 5000,
				success: (res) => {
					uni.hideLoading();
					if (res.data && res.data.code === 200 && res.data.data) {
						const order = res.data.data;
						this.order = {
							id: order.orderNo,
							status: order.status,
							statusText: this.getStatusText(order.status),
							totalPrice: order.totalAmount,
							createTime: order.createTime,
							payTime: order.payTime,
							shipTime: order.shipTime,
							goodsList: order.items.map(item => ({
								id: item.goodsId,
								name: item.goodsName,
								artist: item.artist,
								price: item.price,
								count: item.quantity,
								image: item.image
							})),
							address: order.address,
							logistics: order.logistics
						};
					} 
					else {
						this.loadMockOrder();
					}
				},
				fail: (err) => {
					uni.hideLoading();
					console.log('请求后端失败，使用模拟数据', err);
					this.loadMockOrder();
				}
			});
		},
		loadMockOrder() {
		      const ordersList = this.getMockOrders();
		      const order = ordersList.find(item => item.id === this.orderId);
		      if (order) {
		        this.order = order;
		      } else {
		        uni.showToast({ title: '订单不存在', icon: 'none' });
		        setTimeout(() => {
		          uni.navigateBack();
		        }, 1500);
		      }
		},
		getStatusText(status) {
		      const map = {
		        pending: '待付款',
		        shipping: '待发货',
		        receiving: '待收货',
		        completed: '已完成',
		        cancelled: '已取消'
		      };
		      return map[status] || status;
		},
		// 模拟订单数据（实际应该从全局状态或接口获取）
		getMockOrders() {
			return [
				{
					id: '202603150001',
					status: 'pending',
					statusText: '待付款',
					totalPrice: '299',
					totalCount: 1,
					createTime: '2026-03-15 14:30',
					payTime: '',
					shipTime: '',
					goodsList: [
						{
							id: 1,
							name: '松鹤延年',
							artist: '李慧珍',
							price: '299',
							count: 1,
							image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png'
						}
					],
					address: {
						name: '张三',
						phone: '13800138000',
						fullAddress: '广东省广州市天河区珠江新城XX路XX号'
					},
					logistics: {
						company: '顺丰速运',
						trackingNo: 'SF1234567890'
					}
				},
				{
					id: '202603100002',
					status: 'completed',
					statusText: '已完成',
					totalPrice: '558',
					totalCount: 2,
					createTime: '2026-03-10 10:15',
					payTime: '2026-03-10 10:20',
					shipTime: '2026-03-11 09:00',
					goodsList: [
						{
							id: 2,
							name: '瑶族盘王印',
							artist: '盘秀英',
							price: '399',
							count: 1,
							image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png'
						},
						{
							id: 4,
							name: '福字剪纸',
							artist: '李慧珍',
							price: '99',
							count: 1,
							image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/fuzijianzhi.png'
						}
					],
					address: {
						name: '李四',
						phone: '13900139000',
						fullAddress: '北京市朝阳区XX路XX号'
					},
					logistics: {
						company: '中通快递',
						trackingNo: 'ZT1234567890'
					}
				},
				{
					id: '202603050003',
					status: 'shipping',
					statusText: '待发货',
					totalPrice: '159',
					totalCount: 1,
					createTime: '2026-03-05 16:20',
					payTime: '2026-03-05 16:25',
					shipTime: '',
					goodsList: [
						{
							id: 3,
							name: '双凤朝阳花灯',
							artist: '陈光明',
							price: '159',
							count: 1,
							image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png'
						}
					],
					address: {
						name: '王五',
						phone: '13700137000',
						fullAddress: '上海市浦东新区XX路XX号'
					},
					logistics: {}
				},
				{
					id: '202602280004',
					status: 'receiving',
					statusText: '待收货',
					totalPrice: '259',
					totalCount: 1,
					createTime: '2026-02-28 09:45',
					payTime: '2026-02-28 09:50',
					shipTime: '2026-03-01 14:30',
					goodsList: [
						{
							id: 5,
							name: '瑶族长鼓舞',
							artist: '盘秀英',
							price: '259',
							count: 1,
							image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png'
						}
					],
					address: {
						name: '赵六',
						phone: '13600136000',
						fullAddress: '深圳市南山区XX路XX号'
					},
					logistics: {
						company: '圆通速递',
						trackingNo: 'YT1234567890'
					}
				}
			]
		},
		getStatusClass(status) {
			const map = {
				pending: 'status-pending',
				shipping: 'status-shipping',
				receiving: 'status-receiving',
				completed: 'status-completed',
				cancelled: 'status-cancelled'
			}
			return map[status] || ''
		},
		getStatusIcon(status) {
			const map = {
				pending: '⏰',
				shipping: '📦',
				receiving: '🚚',
				completed: '✅',
				cancelled: '❌'
			}
			return map[status] || '📝'
		},
		getStatusDesc(status) {
			const map = {
				pending: '请尽快完成支付，超时订单将自动取消',
				shipping: '商家正在准备您的商品，请耐心等待',
				receiving: '商品已发出，请留意物流信息',
				completed: '订单已完成，感谢您的购买',
				cancelled: '订单已取消'
			}
			return map[status] || ''
		},
		cancelOrder() {
		  uni.showModal({
		    title: '提示',
		    content: '确定要取消该订单吗？',
		    success: (res) => {
		      if (res.confirm) {
		        uni.showLoading({ title: '取消中...' });
		        
		        // 更新本地存储中的订单状态
		        const ordersList = uni.getStorageSync('ordersList') || [];
		        const orderIndex = ordersList.findIndex(o => o.id === this.orderId);
		        if (orderIndex !== -1) {
		          // 从列表中移除
		          ordersList.splice(orderIndex, 1);
		          uni.setStorageSync('ordersList', ordersList);
		          
		          // 发送刷新事件
		          uni.$emit('refreshUserStats');
		          uni.$emit('updateOrderCount', { count: ordersList.length });
		        }
		        
		        // 调用后端接口
		        uni.request({
		          url: API_BASE_URL + '/order/cancel',
		          method: 'POST',
		          data: { orderId: this.orderId },
		          complete: () => {
		            uni.hideLoading();
		            uni.showToast({ title: '已取消订单', icon: 'success' });
		            setTimeout(() => {
		              uni.navigateBack();
		            }, 1500);
		          }
		        });
		      }
		    }
		  });
		},
		payOrder() {
		      uni.request({
		        url: API_BASE_URL + '/order/pay',
		        method: 'POST',
		        data: { orderId: this.orderId },
		        success: (res) => {
		          if (res.data && res.data.code === 200) {
		            uni.showToast({ title: '支付成功', icon: 'success' });
		            setTimeout(() => {
		              uni.navigateBack();
		            }, 1500);
		          } else {
		            uni.showToast({ title: '模拟支付成功', icon: 'success' });
		            setTimeout(() => {
		              uni.navigateBack();
		            }, 1500);
		          }
		        },
		        fail: () => {
		          uni.showToast({ title: '模拟支付成功', icon: 'success' });
		          setTimeout(() => {
		            uni.navigateBack();
		          }, 1500);
		        }
		      });
		},
		confirmReceive() {
		    uni.showModal({
		        title: '提示',
		        content: '确认已收到商品？',
		        success: (res) => {
					if (res.confirm) {
						uni.request({
							url: API_BASE_URL + '/order/confirm',
							method: 'POST',
							data: { orderId: this.orderId },
							success: () => {
								uni.showToast({ title: '确认收货成功', icon: 'success' });
								setTimeout(() => {
									uni.navigateBack();
								}, 1500);
							},
							fail: () => {
								uni.showToast({ title: '确认收货成功', icon: 'success' });
								setTimeout(() => {
									uni.navigateBack();
								}, 1500);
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
	padding: 20rpx 30rpx 120rpx;
}

.status-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 40rpx;
	margin-bottom: 20rpx;
	display: flex;
	align-items: center;
	gap: 30rpx;
}

.status-icon .icon {
	font-size: 60rpx;
}

.status-info {
	flex: 1;
}

.status-text {
	font-size: 32rpx;
	font-weight: 600;
	display: block;
	margin-bottom: 8rpx;
}

.status-desc {
	font-size: 24rpx;
	color: #999;
}

.status-pending .status-text { color: #ff6b35; }
.status-shipping .status-text { color: #d4af37; }
.status-receiving .status-text { color: #52c41a; }
.status-completed .status-text { color: #999; }
.status-cancelled .status-text { color: #ff4d4f; }

.info-card {
	background: #fff;
	border-radius: 20rpx;
	margin-bottom: 20rpx;
	overflow: hidden;
}

.card-title {
	padding: 30rpx;
	border-bottom: 2rpx solid #F0E8DC;
	font-size: 28rpx;
	font-weight: 600;
	color: #2C241A;
}

.address-info {
	padding: 30rpx;
}

.address-info .name,
.address-info .phone {
	font-size: 28rpx;
	color: #333;
	margin-right: 20rpx;
}

.address-info .address {
	font-size: 26rpx;
	color: #666;
	margin-top: 16rpx;
	display: block;
	line-height: 1.5;
}

.goods-list {
	padding: 0 30rpx;
}

.goods-item {
	display: flex;
	gap: 20rpx;
	padding: 30rpx 0;
	border-bottom: 2rpx solid #F5F0F0;
}

.goods-item:last-child {
	border-bottom: none;
}

.goods-img {
	width: 140rpx;
	height: 140rpx;
	border-radius: 16rpx;
	background: #E6D5B8;
	flex-shrink: 0;
}

.goods-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.goods-name {
	font-size: 28rpx;
	font-weight: 600;
	color: #2C241A;
}

.goods-artist {
	font-size: 22rpx;
	color: #d4af37;
}

.goods-price {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.goods-price .price {
	font-size: 28rpx;
	font-weight: 600;
	color: #d4af37;
}

.goods-price .count {
	font-size: 24rpx;
	color: #999;
}

.order-info {
	padding: 30rpx;
}

.info-row {
	display: flex;
	justify-content: space-between;
	padding: 16rpx 0;
	font-size: 26rpx;
}

.info-row .label {
	color: #999;
}

.info-row .value {
	color: #333;
}

.total-row {
	padding-top: 20rpx;
	margin-top: 10rpx;
	border-top: 2rpx solid #F0E8DC;
}

.total-price {
	font-size: 32rpx;
	font-weight: 600;
	color: #d4af37;
}

.footer-btns {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #fff;
	padding: 20rpx 30rpx;
	display: flex;
	gap: 20rpx;
	box-shadow: 0 -4rpx 16rpx rgba(0,0,0,0.04);
}

.footer-btns button {
	flex: 1;
	height: 80rpx;
	line-height: 80rpx;
	border-radius: 40rpx;
	font-size: 28rpx;
	margin: 0;
}

.btn-cancel {
	background: #f5f5f5;
	color: #666;
}

.btn-pay, .btn-confirm {
	background: #d4af37;
	color: #fff;
}
</style>