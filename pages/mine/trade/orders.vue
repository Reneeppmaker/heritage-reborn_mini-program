<template>
	<view class="container">
    <!-- 订单状态切换 -->
    <scroll-view class="tabs-scroll" scroll-x>
      <view class="tab-item" :class="{ active: currentTab === item.value }" 
            v-for="item in tabs" :key="item.value" 
            @click="switchTab(item.value)">
        <text>{{ item.name }}</text>
        <view class="tab-line" v-if="currentTab === item.value"></view>
      </view>
    </scroll-view>

    <!-- 订单列表 -->
    <view class="order-list" v-if="filteredOrders.length > 0">
      <view class="order-item" v-for="order in filteredOrders" :key="order.id" @click="goOrderDetail(order)">
        <view class="order-header">
          <text class="order-shop">非遗商城</text>
          <text class="order-status" :class="getStatusClass(order.status)">{{ order.statusText }}</text>
        </view>
        
        <view class="order-goods" v-for="goods in order.goodsList" :key="goods.id">
          <image :src="goods.image" mode="aspectFill" class="order-goods-img"></image>
          <view class="order-goods-info">
            <text class="order-goods-name">{{ goods.name }}</text>
            <text class="order-goods-artist">{{ goods.artist }}</text>
            <view class="order-goods-price">
              <text class="price">¥{{ goods.price }}</text>
              <text class="count">x{{ goods.count }}</text>
            </view>
          </view>
        </view>
        
        <view class="order-footer">
          <text class="order-total">共{{ order.totalCount }}件 实付：¥{{ order.totalPrice }}</text>
          <view class="order-btns">
            <button v-if="order.status === 'pending'" class="btn-cancel" @click.stop="cancelOrder(order)">取消订单</button>
            <button v-if="order.status === 'pending'" class="btn-pay" @click.stop="payOrder(order)">去支付</button>
            <button v-if="order.status === 'completed'" class="btn-review" @click.stop="reviewOrder(order)">去评价</button>
            <button v-if="order.status === 'completed'" class="btn-buyagain" @click.stop="buyAgain(order)">再次购买</button>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty">
      <text class="empty-icon">📦</text>
      <text class="empty-text">暂无订单</text>
      <button class="btn-shop" @click="goShopping">去逛逛</button>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      currentTab: 'all',
      tabs: [
        { name: '全部', value: 'all' },
        { name: '待付款', value: 'pending' },
        { name: '待发货', value: 'shipping' },
        { name: '待收货', value: 'receiving' },
        { name: '已完成', value: 'completed' },
        { name: '已取消', value: 'cancelled' }
      ],
      orders: [
        {
          id: '202603150001',
          status: 'pending',
          statusText: '待付款',
          totalPrice: '299',
          totalCount: 1,
          createTime: '2026-03-15 14:30',
          goodsList: [
            {
              id: 1,
              name: '松鹤延年',
              artist: '李慧珍',
              price: '299',
              count: 1,
              image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png'
            }
          ]
        },
        {
          id: '202603100002',
          status: 'completed',
          statusText: '已完成',
          totalPrice: '558',
          totalCount: 2,
          createTime: '2026-03-10 10:15',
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
          ]
        },
        {
          id: '202603050003',
          status: 'shipping',
          statusText: '待发货',
          totalPrice: '159',
          totalCount: 1,
          createTime: '2026-03-05 16:20',
          goodsList: [
            {
              id: 3,
              name: '双凤朝阳花灯',
              artist: '陈光明',
              price: '159',
              count: 1,
              image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png'
            }
          ]
        },
        {
          id: '202602280004',
          status: 'receiving',
          statusText: '待收货',
          totalPrice: '259',
          totalCount: 1,
          createTime: '2026-02-28 09:45',
          goodsList: [
            {
              id: 5,
              name: '瑶族长鼓舞',
              artist: '盘秀英',
              price: '259',
              count: 1,
              image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png'
            }
          ]
        }
      ],
	  userId: null,
	  loading: false
    };
  },
  computed: {
    filteredOrders() {
      if (this.currentTab === 'all') return this.orders;
      return this.orders.filter(order => order.status === this.currentTab);
    }
  },
    onLoad() {
      this.userId = uni.getStorageSync('userId') || 1;
      this.loadOrders();
    },
    onPullDownRefresh() {
      this.loadOrders(false, () => {
        uni.stopPullDownRefresh();
      });
    },
  methods: {
	loadOrders(append = false, callback) {
	  this.loading = true;
	  const status = this.currentTab === 'all' ? '' : this.currentTab;
	  
	  uni.request({
	    url: API_BASE_URL + '/order/list',
	    method: 'GET',
	    data: { userId: this.userId, status },
	    timeout: 5000,
	    success: (res) => {
	      this.loading = false;
	      if (res.data && res.data.code === 200 && res.data.data) {
	        const newOrders = res.data.data.map(order => ({
	          id: order.orderNo,
	          status: order.status,
	          statusText: this.getStatusText(order.status),
	          totalPrice: order.totalAmount,
	          totalCount: order.totalCount,
	          createTime: order.createTime,
	          goodsList: order.items.map(item => ({
	            id: item.goodsId,
	            name: item.goodsName,
	            artist: item.artist,
	            price: item.price,
	            count: item.quantity,
	            image: item.image
	          }))
	        }));
	        this.orders = newOrders;
	        // 保存订单列表到本地存储
	        uni.setStorageSync('ordersList', this.orders);
	        
	        // 更新订单数量统计
	        this.updateOrderCount();
	      } else {
	        this.loadLocalOrders();
	      }
	    },
	    fail: (err) => {
	      this.loading = false;
	      console.log('请求后端失败，使用本地数据', err);
	      // 不要每次都调用 loadLocalOrders，它可能会覆盖数据
	      // 改为从本地存储读取，如果没有则用模拟数据
	      const savedOrders = uni.getStorageSync('ordersList');
	      if (savedOrders && savedOrders.length > 0) {
	        this.orders = savedOrders;
	        this.updateOrderCount();
	        console.log('使用本地订单数据，数量:', this.orders.length);
	      } else {
	        this.loadLocalOrders(); // 只在真正没有数据时才调用
	      }
	      // 可选：静默提示用户
	      // uni.showToast({ title: '使用本地数据', icon: 'none' });
	    },
	    complete: () => {
	      callback && callback();
	    }
	  });
	},
	
	// 新增：更新订单数量统计的方法
	updateOrderCount() {
	  const orderCount = this.orders.length;
	  const stats = uni.getStorageSync('userStats') || {};
	  stats.orders = orderCount;
	  uni.setStorageSync('userStats', stats);
	  // 发送事件通知 mine 页面更新
	  uni.$emit('updateOrderCount', { count: orderCount });
	},
	
	loadLocalOrders() {
	  // 优先从本地存储读取已保存的订单列表
	  const savedOrders = uni.getStorageSync('ordersList');
	  
	  if (savedOrders && savedOrders.length > 0) {
	    // 如果本地有数据，直接使用（保留用户操作后的状态）
	    this.orders = savedOrders;
	    console.log('从本地加载订单列表，数量:', this.orders.length);
	  } else {
	    // 只在完全没有本地数据时才使用模拟数据
	    const mockOrders = [
	      {
	        id: '202603150001',
	        status: 'pending',
	        statusText: '待付款',
	        totalPrice: 299,
	        totalCount: 1,
	        createTime: '2026-03-15 14:30',
	        goodsList: [{ id: 1, name: '松鹤延年', artist: '李慧珍', price: 299, count: 1, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png' }]
	      },
	      {
	        id: '202603100002',
	        status: 'completed',
	        statusText: '已完成',
	        totalPrice: 558,
	        totalCount: 2,
	        createTime: '2026-03-10 10:15',
	        goodsList: [
	          { id: 2, name: '瑶族盘王印', artist: '盘秀英', price: 399, count: 1, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png' },
	          { id: 4, name: '福字剪纸', artist: '李慧珍', price: 99, count: 1, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/fuzijianzhi.png' }
	        ]
	      },
	      {
	        id: '202603050003',
	        status: 'shipping',
	        statusText: '待发货',
	        totalPrice: 159,
	        totalCount: 1,
	        createTime: '2026-03-05 16:20',
	        goodsList: [{ id: 3, name: '双凤朝阳花灯', artist: '陈光明', price: 159, count: 1, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png' }]
	      },
	      {
	        id: '202602280004',
	        status: 'receiving',
	        statusText: '待收货',
	        totalPrice: 259,
	        totalCount: 1,
	        createTime: '2026-02-28 09:45',
	        goodsList: [{ id: 5, name: '瑶族长鼓舞', artist: '盘秀英', price: 259, count: 1, image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png' }]
	      }
	    ];
	    this.orders = mockOrders;
	    // 首次初始化时保存到本地
	    uni.setStorageSync('ordersList', this.orders);
	  }
	  
	  this.updateOrderCount();
	},
	    
	getStatusText(status) {
	    const map = { pending: '待付款', shipping: '待发货', receiving: '待收货', completed: '已完成', cancelled: '已取消' };
	    return map[status] || status;
	},
	getStatusClass(status) {
	  const map = {
	    pending: 'status-pending',
	    shipping: 'status-shipping',
	    receiving: 'status-receiving',
	    completed: 'status-completed',
	    cancelled: 'status-cancelled'
	  };
	  return map[status] || '';
	},
    switchTab(tab) {
      this.currentTab = tab;
	  this.loadOrders();
    },
    goOrderDetail(order) {
      uni.navigateTo({ url: `/pages/mine/trade/orderDetail?id=${order.id}` });
    },
	
    // 取消订单
    cancelOrder(order) {
      uni.showModal({
        title: '提示',
        content: '确定要取消该订单吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '取消中...' });
            
            // 立即从列表中移除（更新当前页面的 orders 数组）
            const index = this.orders.findIndex(o => o.id === order.id);
            if (index !== -1) {
              this.orders.splice(index, 1);
            }
            
            // 同时从 filteredOrders 中也会移除（因为是 computed 属性）
            
            // 保存到本地存储
            uni.setStorageSync('ordersList', this.orders);
            
            // 更新订单数量统计
            this.updateOrderCount();
            
            // 发送刷新事件通知 mine 页面
            uni.$emit('refreshUserStats');
            
            // 调用后端接口（异步，不阻塞UI）
            uni.request({
              url: API_BASE_URL + '/order/cancel',
              method: 'POST',
              data: { orderId: order.id },
              complete: () => {
                uni.hideLoading();
                uni.showToast({ title: '已取消订单', icon: 'success' });
              }
            });
          }
        }
      });
    },
	
    payOrder(order) {
      uni.showToast({ title: '模拟支付成功', icon: 'success' });
    },
    reviewOrder(order) {
      uni.navigateTo({ url: `/pages/mine/trade/review?orderId=${order.id}` });
    },
    buyAgain(order) {
      uni.showToast({ title: '已加入购物车', icon: 'success' });
    },
    goShopping() {
      uni.switchTab({ url: '/pages/mall/mall' });
    }
  }
};
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #F8F5F0;
}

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
}

.tab-item.active {
  color: #d4af37;
  font-weight: 600;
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

.order-list {
  padding: 20rpx 30rpx;
}

.order-item {
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.04);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 30rpx;
  border-bottom: 2rpx solid #F0E8DC;
}

.order-shop {
  font-size: 28rpx;
  font-weight: 600;
  color: #2C241A;
}

.order-status {
  font-size: 24rpx;
  padding: 6rpx 16rpx;
  border-radius: 24rpx;
}

.status-pending {
  color: #ff6b35;
  background: #fff0e6;
}

.status-shipping {
  color: #d4af37;
  background: #fef5e6;
}

.status-receiving {
  color: #52c41a;
  background: #f6ffed;
}

.status-completed {
  color: #999;
  background: #f5f5f5;
}

.status-cancelled {
  color: #ff4d4f;
  background: #fff1f0;
}

.order-goods {
  display: flex;
  gap: 20rpx;
  padding: 24rpx 30rpx;
  border-bottom: 2rpx solid #F5F0F0;
}

.order-goods-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 16rpx;
  background: #E6D5B8;
}

.order-goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.order-goods-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #2C241A;
}

.order-goods-artist {
  font-size: 22rpx;
  color: #d4af37;
}

.order-goods-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-goods-price .price {
  font-size: 28rpx;
  font-weight: 600;
  color: #d4af37;
}

.order-goods-price .count {
  font-size: 24rpx;
  color: #999;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  background: #FAFAFA;
}

.order-total {
  font-size: 24rpx;
  color: #666;
}

.order-btns {
  display: flex;
  gap: 20rpx;
}

.order-btns button {
  font-size: 24rpx;
  padding: 10rpx 28rpx;
  border-radius: 40rpx;
  margin: 0;
  background: transparent;
}

.order-btns button::after {
  border: none;
}

.btn-cancel {
  color: #999;
  border: 2rpx solid #ddd;
}

.btn-pay {
  color: #fff;
  background: #d4af37;
}

.btn-review, .btn-buyagain {
  color: #d4af37;
  border: 2rpx solid #d4af37;
}

.empty {
  text-align: center;
  padding: 120rpx 30rpx;
}

.empty-icon {
  font-size: 100rpx;
  display: block;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  display: block;
  margin-bottom: 40rpx;
}

.btn-shop {
  background: #d4af37;
  color: #fff;
  font-size: 28rpx;
  padding: 20rpx 50rpx;
  border-radius: 48rpx;
  width: auto;
}
</style>