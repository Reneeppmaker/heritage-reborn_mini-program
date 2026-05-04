<template>
	<view class="container">
		<!-- 课程视频/封面 -->
		<view class="video-section">
			<image :src="courseCover" mode="aspectFill" class="course-cover" @error="onImageError"></image>
			<view class="play-btn" @click="playVideo">
				<text class="play-icon">▶</text>
			</view>
		</view>

		<!-- 课程信息 -->
		<view class="info-section">
			<text class="course-name">{{ courseInfo.name || '课程加载中' }}</text>
			<text class="course-artist">{{ courseInfo.artist || '非遗匠人' }}</text>
			<view class="course-stats">
				<text class="stat">📺 {{ courseInfo.episodes || 0 }}节课</text>
				<text class="stat">👥 {{ courseInfo.students || 0 }}人学习</text>
				<text class="stat">⭐ {{ courseInfo.rating || 5 }}分</text>
			</view>
			<view class="course-price">
				<text class="price" v-if="courseInfo.price > 0">¥{{ courseInfo.price }}</text>
				<text class="free" v-else>免费</text>
			</view>
		</view>

		<!-- 课程大纲 -->
		<view class="section-card">
			<view class="section-title">
				<text>课程大纲</text>
			</view>
			<view class="chapter-list" v-if="courseInfo.chapters && courseInfo.chapters.length > 0">
				<view class="chapter-item" v-for="(chapter, index) in courseInfo.chapters" :key="index">
					<view class="chapter-header" @click="toggleChapter(index)">
						<text class="chapter-icon">{{ chapter.expanded ? '▼' : '▶' }}</text>
						<text class="chapter-name">{{ chapter.name }}</text>
						<text class="chapter-duration">{{ chapter.duration }}</text>
					</view>
					<view class="lesson-list" v-if="chapter.expanded">
						<view class="lesson-item" v-for="(lesson, lIndex) in chapter.lessons" :key="lIndex" @click="playLesson(lesson)">
							<text class="lesson-icon">{{ lesson.isFree ? '🔓' : '🔒' }}</text>
							<text class="lesson-name">{{ lesson.name }}</text>
							<text class="lesson-duration">{{ lesson.duration }}</text>
						</view>
					</view>
				</view>
			</view>
			<view v-else class="empty-chapter">
				<text>课程大纲加载中...</text>
			</view>
		</view>

		<!-- 课程介绍 -->
		<view class="section-card">
			<view class="section-title">
				<text>课程介绍</text>
			</view>
			<text class="course-desc">{{ courseInfo.description || '暂无课程介绍' }}</text>
		</view>

		<!-- 讲师介绍 -->
		<view class="section-card">
			<view class="section-title">
				<text>讲师介绍</text>
			</view>
			<view class="teacher-info">
				<image :src="getTeacherAvatar()" mode="aspectFill" class="teacher-avatar"></image>
				<view class="teacher-detail">
					<text class="teacher-name">{{ courseInfo.teacher?.name || courseInfo.artist || '非遗匠人' }}</text>
					<text class="teacher-title">{{ courseInfo.teacher?.title || '非遗传承人' }}</text>
					<text class="teacher-desc">{{ courseInfo.teacher?.desc || '多年从事非遗技艺传承与教学，经验丰富。' }}</text>
				</view>
			</view>
		</view>

		<!-- 评价列表 -->
		<view class="section-card">
			<view class="section-title">
				<text>学员评价</text>
				<text class="more-btn" @click="viewAllReviews">查看全部</text>
			</view>
			<view class="review-list" v-if="courseInfo.reviews && courseInfo.reviews.length > 0">
				<view class="review-item" v-for="(review, index) in courseInfo.reviews" :key="index">
					<image :src="review.avatar || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png'" mode="aspectFill" class="review-avatar"></image>
					<view class="review-content">
						<text class="review-name">{{ review.name }}</text>
						<view class="review-stars">
							<text class="star" v-for="i in 5" :key="i">★</text>
						</view>
						<text class="review-text">{{ review.content }}</text>
					</view>
				</view>
			</view>
			<view v-else class="empty-review">
				<text>暂无评价，快来成为第一个评价的人吧~</text>
			</view>
		</view>

		<!-- 底部按钮 -->
		<view class="footer-bar">
			<view class="collect-btn" @click="toggleCollect">
				<text class="collect-icon">{{ isCollected ? '❤️' : '🤍' }}</text>
				<text class="collect-text">收藏</text>
			</view>
			<view class="share-btn" @click="shareCourse">
				<text class="share-icon">📤</text>
				<text class="share-text">分享</text>
			</view>
			<button class="buy-btn" @click="startLearning">
				{{ hasPurchased ? '继续学习' : (courseInfo.price > 0 ? '立即购买' : '免费学习') }}
			</button>
		</view>
	</view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
	data() {
		return {
			courseId: '',
			isCollected: false,
			hasPurchased: false,
			courseCover: '',
			courseInfo: {
				id: '',
				name: '',
				artist: '',
				cover: '',
				episodes: 0,
				students: 0,
				rating: 0,
				price: 0,
				description: '',
				chapters: [],
				teacher: {
					name: '',
					title: '',
					avatar: '',
					desc: ''
				},
				reviews: []
			}
		}
	},
	onLoad(options) {
		if (options.id) {
			this.courseId = options.id
			this.loadCourseDetail()
		}
	},
	methods: {
		// 图片加载失败时的处理
		onImageError() {
			console.log('图片加载失败，使用默认图片');
			this.courseCover = 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png';
		},
		
		// 根据课程名称获取封面图片（核心方法）
		getCourseCoverByCourseName(courseName) {
			if (!courseName) return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png';
			
			// 匹配新增的三门课程图片（study目录）
			if (courseName.includes('花灯进阶') || courseName.includes('花灯制作进阶')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg';
			}
			if (courseName.includes('剪纸鉴赏') || courseName.includes('剪纸艺术鉴赏')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg';
			}
			if (courseName.includes('瑶族讲座') || courseName.includes('瑶族文化讲座')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg';
			}
			
			// 原有课程图片（mall目录）
			if (courseName.includes('剪纸艺术入门')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png';
			}
			if (courseName.includes('瑶族刺绣基础')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png';
			}
			if (courseName.includes('传统花灯制作') && !courseName.includes('进阶')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png';
			}
			if (courseName.includes('剪纸进阶')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png';
			}
			if (courseName.includes('瑶族刺绣进阶')) {
				return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png';
			}
			
			return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png';
		},
		
		getTeacherAvatar() {
			if (this.courseInfo.teacher && this.courseInfo.teacher.avatar) {
				return this.courseInfo.teacher.avatar
			}
			// 根据匠人名称返回默认头像
			if (this.courseInfo.artist === '李慧珍') return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png'
			if (this.courseInfo.artist === '盘秀英') return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg'
			if (this.courseInfo.artist === '陈光明') return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg'
			return 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png'
		},
		
		// 加载课程详情
		loadCourseDetail() {
			uni.showLoading({ title: '加载中...' });
			
			// 尝试从后端获取
			uni.request({
				url: API_BASE_URL + '/course/detail/' + this.courseId,
				method: 'GET',
				timeout: 8000,
				success: (res) => {
					uni.hideLoading();
					if (res.data && res.data.code === 200 && res.data.data) {
						const courseData = res.data.data;
						this.courseInfo = courseData;
						// 设置封面图片（优先使用本地匹配）
						this.courseCover = this.getCourseCoverByCourseName(courseData.name);
						this.checkPurchaseStatus();
					} else {
						this.loadMockCourse();
					}
				},
				fail: (err) => {
					uni.hideLoading();
					console.log('请求后端失败，使用模拟数据', err);
					this.loadMockCourse();
				}
			});
		},
		
		// 检查购买状态
		checkPurchaseStatus() {
			const userId = uni.getStorageSync('userId') || 1;
			// 免费课程直接设置为已购买
			if (this.courseInfo.price === 0) {
				this.hasPurchased = true;
				return;
			}
			
			uni.request({
				url: API_BASE_URL + '/course/checkPurchased',
				method: 'GET',
				data: { userId: userId, courseId: this.courseId },
				success: (res) => {
					if (res.data && res.data.code === 200) {
						this.hasPurchased = res.data.data === true;
					}
				},
				fail: () => {
					// 接口失败，默认未购买
					this.hasPurchased = false;
				}
			});
		},
		
		// 使用模拟数据
		loadMockCourse() {
			const coursesList = this.getMockCourses();
			const course = coursesList.find(item => item.id == this.courseId);
			if (course) {
				this.courseInfo = course;
				// 设置封面图片（使用本地匹配）
				this.courseCover = this.getCourseCoverByCourseName(course.name);
				this.hasPurchased = course.price === 0;
			} else {
				uni.showToast({ title: '课程不存在', icon: 'none' });
				setTimeout(() => {
					uni.navigateBack();
				}, 1500);
			}
		},
		
		// 模拟课程数据（8门课程完整数据）
		getMockCourses() {
			return [
				{
					id: 1,
					name: '剪纸艺术入门',
					artist: '李慧珍',
					cover: '',
					episodes: 12,
					students: 2345,
					rating: 4.8,
					price: 99,
					description: '剪纸是中国传统民间艺术之一，本课程将从基础工具认识开始，逐步教授剪纸的基本技法和创作思路。无论你是零基础还是有一定基础的爱好者，都能在本课程中找到适合自己的内容。',
					chapters: [
						{
							name: '第一章：剪纸基础知识',
							duration: '45分钟',
							expanded: true,
							lessons: [
								{ name: '剪纸工具介绍', duration: '10分钟', isFree: true },
								{ name: '纸张的选择与处理', duration: '15分钟', isFree: false },
								{ name: '基本刀法练习', duration: '20分钟', isFree: false }
							]
						},
						{
							name: '第二章：基础剪纸技法',
							duration: '60分钟',
							expanded: false,
							lessons: [
								{ name: '对称剪纸技法', duration: '20分钟', isFree: false },
								{ name: '连续剪纸技法', duration: '20分钟', isFree: false },
								{ name: '团花剪纸技法', duration: '20分钟', isFree: false }
							]
						},
						{
							name: '第三章：传统纹样实践',
							duration: '90分钟',
							expanded: false,
							lessons: [
								{ name: '福字剪纸', duration: '30分钟', isFree: false },
								{ name: '喜字剪纸', duration: '30分钟', isFree: false },
								{ name: '生肖剪纸', duration: '30分钟', isFree: false }
							]
						}
					],
					teacher: {
						name: '李慧珍',
						title: '非遗剪纸传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png',
						desc: '非物质文化遗产剪纸项目代表性传承人，从事剪纸艺术创作与教学20余年，作品多次获得国家级奖项。'
					},
					reviews: [
						{
							name: '剪纸爱好者',
							avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
							rating: 5,
							content: '非常棒的课程！老师讲得很详细，从基础开始，零基础也能学会。'
						}
					]
				},
				{
					id: 2,
					name: '瑶族刺绣基础技法',
					artist: '盘秀英',
					cover: '',
					episodes: 15,
					students: 1890,
					rating: 4.9,
					price: 199,
					description: '瑶族刺绣是国家级非物质文化遗产，本课程将系统讲解瑶族刺绣的基本针法、图案设计和色彩搭配。通过学习，你将掌握瑶族刺绣的核心技艺。',
					chapters: [
						{
							name: '第一章：刺绣基础知识',
							duration: '50分钟',
							expanded: true,
							lessons: [
								{ name: '刺绣工具介绍', duration: '10分钟', isFree: true },
								{ name: '布料的选择与处理', duration: '15分钟', isFree: false },
								{ name: '基本针法练习', duration: '25分钟', isFree: false }
							]
						},
						{
							name: '第二章：瑶族传统纹样',
							duration: '80分钟',
							expanded: false,
							lessons: [
								{ name: '盘王印纹样', duration: '30分钟', isFree: false },
								{ name: '八角花纹样', duration: '25分钟', isFree: false },
								{ name: '太阳纹样', duration: '25分钟', isFree: false }
							]
						}
					],
					teacher: {
						name: '盘秀英',
						title: '瑶族刺绣传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg',
						desc: '瑶族刺绣省级代表性传承人，从事刺绣技艺传承工作30余年，培养了大批刺绣人才。'
					},
					reviews: [
						{
							name: '刺绣爱好者',
							avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
							rating: 5,
							content: '盘老师讲得非常细致，瑶族刺绣真的很美！'
						}
					]
				},
				{
					id: 3,
					name: '传统花灯制作',
					artist: '陈光明',
					cover: '',
					episodes: 10,
					students: 1560,
					rating: 4.7,
					price: 129,
					description: '传统花灯制作技艺是珍贵的非物质文化遗产。本课程将从花灯骨架制作开始，教授裱糊、装饰等完整工艺流程。',
					chapters: [
						{
							name: '第一章：花灯基础知识',
							duration: '40分钟',
							expanded: true,
							lessons: [
								{ name: '花灯的种类与特点', duration: '10分钟', isFree: true },
								{ name: '工具与材料介绍', duration: '15分钟', isFree: false },
								{ name: '骨架制作基础', duration: '15分钟', isFree: false }
							]
						},
						{
							name: '第二章：花灯制作工艺',
							duration: '90分钟',
							expanded: false,
							lessons: [
								{ name: '骨架扎制技巧', duration: '30分钟', isFree: false },
								{ name: '裱糊工艺', duration: '30分钟', isFree: false },
								{ name: '装饰与绘画', duration: '30分钟', isFree: false }
							]
						}
					],
					teacher: {
						name: '陈光明',
						title: '花灯制作技艺传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg',
						desc: '传统花灯制作技艺代表性传承人，家族四代从事花灯制作，作品远销海内外。'
					},
					reviews: [
						{
							name: '花灯爱好者',
							avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
							rating: 5,
							content: '终于学会了做花灯，陈老师教得很耐心！'
						}
					]
				},
				{
					id: 4,
					name: '剪纸进阶课程',
					artist: '李慧珍',
					cover: '',
					episodes: 20,
					students: 678,
					rating: 4.9,
					price: 159,
					description: '剪纸进阶课程是传统剪纸技艺的高阶提升课程，本课程从复杂纹样设计入手，教授多层套色、精细剪刻、作品装裱等进阶工艺。',
					chapters: [
						{
							name: '第一章：复杂纹样设计',
							duration: '50分钟',
							expanded: true,
							lessons: [
								{ name: '传统吉祥纹样解析', duration: '15分钟', isFree: true },
								{ name: '多层套色剪纸构图', duration: '20分钟', isFree: false },
								{ name: '阴刻与阳刻结合技法', duration: '15分钟', isFree: false }
							]
						},
						{
							name: '第二章：精细剪刻工艺',
							duration: '120分钟',
							expanded: false,
							lessons: [
								{ name: '精细线条剪刻技巧', duration: '30分钟', isFree: false },
								{ name: '多层套色实操教学', duration: '45分钟', isFree: false },
								{ name: '细节修整与作品定型', duration: '45分钟', isFree: false }
							]
						}
					],
					teacher: {
						name: '李慧珍',
						title: '非遗剪纸传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png',
						desc: '非物质文化遗产剪纸项目代表性传承人，从事剪纸艺术创作与教学40余年。'
					},
					reviews: []
				},
				{
					id: 5,
					name: '瑶族刺绣进阶',
					artist: '盘秀英',
					cover: '',
					episodes: 18,
					students: 423,
					rating: 4.8,
					price: 299,
					description: '瑶族刺绣高级技法，学习传统纹样的创作与设计。',
					chapters: [
						{
							name: '第一章：高级针法',
							duration: '60分钟',
							expanded: true,
							lessons: [
								{ name: '盘金绣技法', duration: '20分钟', isFree: false },
								{ name: '打籽绣技法', duration: '20分钟', isFree: false },
								{ name: '套针绣技法', duration: '20分钟', isFree: false }
							]
						}
					],
					teacher: {
						name: '盘秀英',
						title: '瑶族刺绣传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg',
						desc: '瑶族刺绣省级代表性传承人。'
					},
					reviews: []
				},
				{
					id: 6,
					name: '花灯制作进阶',
					artist: '陈光明',
					cover: '',
					episodes: 12,
					students: 356,
					rating: 4.7,
					price: 199,
					description: '复杂花灯制作技艺，学习宫灯、走马灯等传统花灯。',
					chapters: [
						{
							name: '第一章：宫灯制作',
							duration: '90分钟',
							expanded: true,
							lessons: [
								{ name: '宫灯骨架', duration: '30分钟', isFree: false },
								{ name: '宫灯裱糊', duration: '30分钟', isFree: false },
								{ name: '宫灯装饰', duration: '30分钟', isFree: false }
							]
						}
					],
					teacher: {
						name: '陈光明',
						title: '花灯制作技艺传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg',
						desc: '传统花灯制作技艺代表性传承人。'
					},
					reviews: []
				},
				{
					id: 7,
					name: '剪纸艺术鉴赏',
					artist: '李慧珍',
					cover: '',
					episodes: 8,
					students: 2340,
					rating: 4.9,
					price: 0,
					description: '了解剪纸艺术的文化内涵，免费课程。',
					chapters: [
						{
							name: '第一章：剪纸艺术史',
							duration: '60分钟',
							expanded: true,
							lessons: [
								{ name: '剪纸的起源', duration: '15分钟', isFree: true },
								{ name: '剪纸的发展', duration: '15分钟', isFree: true },
								{ name: '剪纸的流派', duration: '30分钟', isFree: true }
							]
						}
					],
					teacher: {
						name: '李慧珍',
						title: '非遗剪纸传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png',
						desc: '非物质文化遗产剪纸项目代表性传承人。'
					},
					reviews: []
				},
				{
					id: 8,
					name: '瑶族文化讲座',
					artist: '盘秀英',
					cover: '',
					episodes: 6,
					students: 1890,
					rating: 4.8,
					price: 0,
					description: '瑶族文化与刺绣艺术讲座，免费课程。',
					chapters: [
						{
							name: '第一章：瑶族文化',
							duration: '60分钟',
							expanded: true,
							lessons: [
								{ name: '瑶族历史', duration: '20分钟', isFree: true },
								{ name: '瑶族服饰', duration: '20分钟', isFree: true },
								{ name: '瑶族刺绣', duration: '20分钟', isFree: true }
							]
						}
					],
					teacher: {
						name: '盘秀英',
						title: '瑶族刺绣传承人',
						avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg',
						desc: '瑶族刺绣省级代表性传承人。'
					},
					reviews: []
				}
			];
		},
		
		playVideo() {
			uni.showToast({ title: '视频播放功能开发中', icon: 'none' });
		},
		
		playLesson(lesson) {
			if (lesson.isFree || this.hasPurchased) {
				uni.showToast({ title: `播放：${lesson.name}`, icon: 'none' });
			} else {
				uni.showModal({
					title: '提示',
					content: '购买后可观看完整课程',
					confirmText: '立即购买',
					success: (res) => {
						if (res.confirm) this.buyCourse();
					}
				});
			}
		},
		
		toggleChapter(index) {
			if (this.courseInfo.chapters && this.courseInfo.chapters[index]) {
				this.courseInfo.chapters[index].expanded = !this.courseInfo.chapters[index].expanded;
				this.$forceUpdate();
			}
		},
		
		toggleCollect() {
			this.isCollected = !this.isCollected;
			uni.showToast({ title: this.isCollected ? '已收藏' : '已取消收藏', icon: 'success' });
		},
		
		// ========== 分享功能（修复版） ==========
		shareCourse() {
			const shareTitle = this.courseInfo.name || '非遗学堂';
			const shareDesc = this.courseInfo.description || `跟${this.courseInfo.artist || '银发匠人'}学习传统手艺`;
			const shareImage = this.courseCover || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png';
			
			// #ifdef MP-WEIXIN
			// 微信小程序使用 button 的 open-type="share" 或调用分享菜单
			// 这里引导用户点击右上角菜单分享
			uni.showModal({
				title: '分享课程',
				content: `点击右上角"..."按钮，选择"转发给好友"或"分享到朋友圈"`,
				showCancel: false,
				confirmText: '知道了'
			});
			// #endif
			
			// #ifdef APP-PLUS
			uni.share({
				provider: 'weixin',
				type: 0,
				href: `https://yourdomain.com/course/${this.courseId}`,
				title: shareTitle,
				summary: shareDesc,
				imageUrl: shareImage,
				success: () => {
					uni.showToast({ title: '分享成功', icon: 'success' });
				},
				fail: (err) => {
					console.log('分享失败', err);
					uni.showToast({ title: '分享失败', icon: 'none' });
				}
			});
			// #endif
			
			// #ifdef H5
			const shareUrl = window.location.href;
			uni.setClipboardData({
				data: shareUrl,
				success: () => {
					uni.showModal({
						title: '分享课程',
						content: `《${shareTitle}》\n${shareDesc}\n链接已复制，可以分享给好友啦！`,
						showCancel: false,
						confirmText: '知道了'
					});
				}
			});
			// #endif
		},
		// ========== 分享功能结束 ==========
		
		startLearning() {
			if (this.hasPurchased) {
				// 开始学习 - 跳转到课程播放页面（先提示功能开发中）
				uni.showToast({ title: '课程播放功能开发中', icon: 'none' });
			} else if (this.courseInfo.price > 0) {
				this.buyCourse();
			} else {
				this.hasPurchased = true;
				uni.showToast({ title: '开始学习', icon: 'success' });
			}
		},
		
		buyCourse() {
			uni.showModal({
				title: '确认购买',
				content: `购买《${this.courseInfo.name}》价格：¥${this.courseInfo.price}`,
				confirmText: '确认支付',
				success: (res) => {
					if (res.confirm) {
						uni.showLoading({ title: '购买中...' });
						// 模拟购买成功
						setTimeout(() => {
							uni.hideLoading();
							uni.showToast({ title: '购买成功', icon: 'success' });
							this.hasPurchased = true;
						}, 1000);
					}
				}
			});
		},
		
		viewAllReviews() {
			uni.showToast({ title: '全部评价功能开发中', icon: 'none' });
		}
	},
	
	// 微信小程序页面分享配置（需要配合 button open-type="share" 使用）
	onShareAppMessage() {
		return {
			title: this.courseInfo.name || '非遗学堂',
			path: `/pages/mine/trade/courseDetail?id=${this.courseId}`,
			imageUrl: this.courseCover || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png'
		};
	},
	
	onShareTimeline() {
		return {
			title: this.courseInfo.name || '非遗学堂',
			query: `id=${this.courseId}`,
			imageUrl: this.courseCover || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png'
		};
	}
};
</script>

<style scoped>
.container {
	min-height: 100vh;
	background: #F8F5F0;
	padding-bottom: 120rpx;
}

.video-section {
	position: relative;
	width: 100%;
	height: 420rpx;
	background: #333;
}

.course-cover {
	width: 100%;
	height: 100%;
}

.play-btn {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 80rpx;
	height: 80rpx;
	background: rgba(0,0,0,0.6);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.play-icon {
	font-size: 40rpx;
	color: #fff;
	margin-left: 8rpx;
}

.info-section {
	background: #fff;
	padding: 30rpx;
	margin-bottom: 20rpx;
}

.course-name {
	font-size: 36rpx;
	font-weight: 600;
	color: #2C241A;
	display: block;
	margin-bottom: 12rpx;
}

.course-artist {
	font-size: 28rpx;
	color: #d4af37;
	display: block;
	margin-bottom: 16rpx;
}

.course-stats {
	display: flex;
	gap: 30rpx;
	margin-bottom: 20rpx;
}

.stat {
	font-size: 24rpx;
	color: #999;
}

.course-price {
	margin-top: 10rpx;
}

.price {
	font-size: 40rpx;
	font-weight: 600;
	color: #d4af37;
}

.free {
	font-size: 32rpx;
	font-weight: 600;
	color: #52c41a;
}

.section-card {
	background: #fff;
	margin-bottom: 20rpx;
	padding: 30rpx;
}

.section-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #2C241A;
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.more-btn {
	font-size: 24rpx;
	color: #999;
}

.empty-chapter, .empty-review {
	text-align: center;
	padding: 40rpx;
	color: #999;
	font-size: 26rpx;
}

.chapter-item {
	margin-bottom: 20rpx;
	border-bottom: 2rpx solid #F0E8DC;
}

.chapter-header {
	display: flex;
	align-items: center;
	padding: 20rpx 0;
	gap: 16rpx;
}

.chapter-icon {
	font-size: 24rpx;
	color: #999;
}

.chapter-name {
	flex: 1;
	font-size: 28rpx;
	font-weight: 500;
	color: #333;
}

.chapter-duration {
	font-size: 22rpx;
	color: #999;
}

.lesson-list {
	padding-left: 40rpx;
	padding-bottom: 20rpx;
}

.lesson-item {
	display: flex;
	align-items: center;
	padding: 16rpx 0;
	gap: 16rpx;
}

.lesson-icon {
	font-size: 24rpx;
}

.lesson-name {
	flex: 1;
	font-size: 26rpx;
	color: #666;
}

.lesson-duration {
	font-size: 22rpx;
	color: #999;
}

.course-desc {
	font-size: 26rpx;
	color: #666;
	line-height: 1.6;
}

.teacher-info {
	display: flex;
	gap: 20rpx;
}

.teacher-avatar {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	background: #E6D5B8;
	flex-shrink: 0;
}

.teacher-detail {
	flex: 1;
}

.teacher-name {
	font-size: 28rpx;
	font-weight: 600;
	color: #333;
	display: block;
	margin-bottom: 6rpx;
}

.teacher-title {
	font-size: 22rpx;
	color: #d4af37;
	display: block;
	margin-bottom: 10rpx;
}

.teacher-desc {
	font-size: 24rpx;
	color: #999;
	line-height: 1.5;
}

.review-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
}

.review-item {
	display: flex;
	gap: 16rpx;
}

.review-avatar {
	width: 60rpx;
	height: 60rpx;
	border-radius: 50%;
	background: #E6D5B8;
	flex-shrink: 0;
}

.review-content {
	flex: 1;
}

.review-name {
	font-size: 24rpx;
	font-weight: 500;
	color: #333;
	display: block;
	margin-bottom: 6rpx;
}

.review-stars {
	margin-bottom: 8rpx;
}

.review-stars .star {
	font-size: 24rpx;
	color: #ffc107;
}

.review-text {
	font-size: 24rpx;
	color: #666;
	line-height: 1.5;
}

.footer-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #fff;
	padding: 16rpx 30rpx;
	display: flex;
	align-items: center;
	gap: 20rpx;
	box-shadow: 0 -4rpx 16rpx rgba(0,0,0,0.04);
}

.collect-btn, .share-btn {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4rpx;
	padding: 8rpx 16rpx;
}

.collect-icon, .share-icon {
	font-size: 40rpx;
}

.collect-text, .share-text {
	font-size: 20rpx;
	color: #666;
}

.buy-btn {
	flex: 1;
	background: #d4af37;
	color: #fff;
	border-radius: 48rpx;
	height: 72rpx;
	line-height: 72rpx;
	font-size: 28rpx;
	margin: 0;
}

.buy-btn::after {
	border: none;
}
</style>