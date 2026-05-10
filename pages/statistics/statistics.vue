<template>
    <view class="container">
        <view class="month-selector card">
            <view class="selector">
                <text class="label">选择月份</text>
                <picker 
                    mode="date" 
                    fields="month"
                    :value="currentMonth" 
                    @change="onMonthChange"
                >
                    <view class="pick-value">
                        <text>{{ displayMonth }}</text>
                        <text class="arrow">▼</text>
                    </view>
                </picker>
            </view>
        </view>

        <view class="summary card">
            <view class="summary-item income">
                <text class="label">总收入</text>
                <text class="amount">¥{{ statistics.totalIncome.toFixed(2) }}</text>
            </view>
            <view class="summary-item expense">
                <text class="label">总支出</text>
                <text class="amount">¥{{ statistics.totalExpense.toFixed(2) }}</text>
            </view>
            <view class="summary-item balance" :class="statistics.balance >= 0 ? 'positive' : 'negative'">
                <text class="label">结余</text>
                <text class="amount">¥{{ statistics.balance.toFixed(2) }}</text>
            </view>
        </view>

        <view v-if="statistics.totalExpense > 0" class="card">
            <view class="section-title">支出明细</view>
            <view class="category-stats">
                <view 
                    v-for="item in expenseList" 
                    :key="item.id"
                    class="stat-item"
                >
                    <view class="stat-left">
                        <view class="stat-icon expense">{{ item.icon }}</view>
                        <view class="stat-info">
                            <view class="stat-name">{{ item.name }}</view>
                            <view class="stat-bar">
                                <view class="bar-fill" :style="{ width: item.percent + '%' }"></view>
                            </view>
                        </view>
                    </view>
                    <view class="stat-right">
                        <text class="stat-amount">¥{{ item.amount.toFixed(2) }}</text>
                        <text class="stat-percent">{{ item.percent.toFixed(1) }}%</text>
                    </view>
                </view>
            </view>
        </view>

        <view v-if="statistics.totalIncome > 0" class="card">
            <view class="section-title">收入明细</view>
            <view class="category-stats">
                <view 
                    v-for="item in incomeList" 
                    :key="item.id"
                    class="stat-item"
                >
                    <view class="stat-left">
                        <view class="stat-icon income">{{ item.icon }}</view>
                        <view class="stat-info">
                            <view class="stat-name">{{ item.name }}</view>
                            <view class="stat-bar">
                                <view class="bar-fill income" :style="{ width: item.percent + '%' }"></view>
                            </view>
                        </view>
                    </view>
                    <view class="stat-right">
                        <text class="stat-amount">¥{{ item.amount.toFixed(2) }}</text>
                        <text class="stat-percent">{{ item.percent.toFixed(1) }}%</text>
                    </view>
                </view>
            </view>
        </view>

        <view 
            v-if="statistics.totalIncome === 0 && statistics.totalExpense === 0" 
            class="empty"
        >
            <text>本月暂无记录</text>
        </view>

        <button class="clear-btn" @click="confirmClear">清空所有数据</button>
    </view>
</template>

<script>
import { getStatistics, getCategoryInfo, categories } from '@/utils/store.js'

export default {
    data() {
        const now = new Date()
        const year = now.getFullYear()
        const month = String(now.getMonth() + 1).padStart(2, '0')
        return {
            currentMonth: `${year}-${month}`,
            statistics: {
                totalIncome: 0,
                totalExpense: 0,
                balance: 0,
                incomeByCategory: {},
                expenseByCategory: {}
            }
        }
    },
    computed: {
        displayMonth() {
            const [year, month] = this.currentMonth.split('-')
            return `${year}年${parseInt(month)}月`
        },
        expenseList() {
            if (this.statistics.totalExpense === 0) return []
            const list = []
            for (const [id, amount] of Object.entries(this.statistics.expenseByCategory)) {
                const info = getCategoryInfo('expense', id)
                list.push({
                    id,
                    name: info.name,
                    icon: info.icon,
                    amount,
                    percent: (amount / this.statistics.totalExpense) * 100
                })
            }
            return list.sort((a, b) => b.amount - a.amount)
        },
        incomeList() {
            if (this.statistics.totalIncome === 0) return []
            const list = []
            for (const [id, amount] of Object.entries(this.statistics.incomeByCategory)) {
                const info = getCategoryInfo('income', id)
                list.push({
                    id,
                    name: info.name,
                    icon: info.icon,
                    amount,
                    percent: (amount / this.statistics.totalIncome) * 100
                })
            }
            return list.sort((a, b) => b.amount - a.amount)
        }
    },
    onShow() {
        this.loadStatistics()
    },
    methods: {
        onMonthChange(e) {
            this.currentMonth = e.detail.value
            this.loadStatistics()
        },
        loadStatistics() {
            const [year, month] = this.currentMonth.split('-').map(Number)
            this.statistics = getStatistics(year, month)
        },
        confirmClear() {
            uni.showModal({
                title: '提示',
                content: '确定要清空所有记账数据吗？此操作不可恢复！',
                success: (res) => {
                    if (res.confirm) {
                        uni.removeStorageSync('accounts')
                        this.loadStatistics()
                        uni.showToast({ title: '已清空', icon: 'success' })
                    }
                }
            })
        }
    }
}
</script>

<style scoped>
.month-selector {
    margin-bottom: 20rpx;
}

.selector {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.label {
    font-size: 28rpx;
    color: #666;
}

.pick-value {
    display: flex;
    align-items: center;
    font-size: 30rpx;
    color: #007AFF;
}

.arrow {
    font-size: 20rpx;
    margin-left: 8rpx;
}

.summary {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20rpx;
    padding: 30rpx;
}

.summary-item {
    text-align: center;
    flex: 1;
}

.summary-item:not(:last-child) {
    border-right: 1rpx solid #f0f0f0;
}

.summary-item .label {
    display: block;
    font-size: 24rpx;
    color: #999;
    margin-bottom: 10rpx;
}

.summary-item .amount {
    display: block;
    font-size: 32rpx;
    font-weight: 500;
}

.summary-item.income .amount {
    color: #34C759;
}

.summary-item.expense .amount {
    color: #FF3B30;
}

.summary-item.balance.positive .amount {
    color: #007AFF;
}

.summary-item.balance.negative .amount {
    color: #FF9500;
}

.section-title {
    font-size: 30rpx;
    font-weight: 500;
    color: #333;
    margin-bottom: 24rpx;
}

.category-stats {
    margin-top: 10rpx;
}

.stat-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20rpx 0;
}

.stat-item:not(:last-child) {
    border-bottom: 1rpx solid #f5f5f5;
}

.stat-left {
    display: flex;
    align-items: center;
    flex: 1;
}

.stat-icon {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    margin-right: 20rpx;
}

.stat-icon.income {
    background-color: #E8F5E9;
}

.stat-icon.expense {
    background-color: #FFEBEE;
}

.stat-info {
    flex: 1;
}

.stat-name {
    font-size: 28rpx;
    color: #333;
    margin-bottom: 10rpx;
}

.stat-bar {
    height: 8rpx;
    background-color: #f0f0f0;
    border-radius: 4rpx;
    overflow: hidden;
    width: 200rpx;
}

.bar-fill {
    height: 100%;
    background-color: #FF3B30;
    border-radius: 4rpx;
    transition: width 0.3s;
}

.bar-fill.income {
    background-color: #34C759;
}

.stat-right {
    text-align: right;
    margin-left: 20rpx;
}

.stat-amount {
    display: block;
    font-size: 28rpx;
    font-weight: 500;
    color: #333;
    margin-bottom: 4rpx;
}

.stat-percent {
    font-size: 22rpx;
    color: #999;
}

.empty {
    text-align: center;
    padding: 100rpx 0;
    color: #999;
    font-size: 28rpx;
}

.clear-btn {
    background-color: #fff;
    color: #FF3B30;
    border: 1rpx solid #FF3B30;
    border-radius: 16rpx;
    padding: 24rpx;
    margin-top: 60rpx;
    font-size: 28rpx;
}

.clear-btn::after {
    border: none;
}
</style>
