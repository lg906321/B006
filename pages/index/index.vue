<template>
    <view class="container">
        <view class="header card">
            <view class="balance-info">
                <view class="balance-label">本月结余</view>
                <view class="balance-amount" :class="balance >= 0 ? 'positive' : 'negative'">
                    ¥{{ balance.toFixed(2) }}
                </view>
            </view>
            <view class="income-expense">
                <view class="income">
                    <text class="label">收入</text>
                    <text class="amount">¥{{ monthIncome.toFixed(2) }}</text>
                </view>
                <view class="expense">
                    <text class="label">支出</text>
                    <text class="amount">¥{{ monthExpense.toFixed(2) }}</text>
                </view>
            </view>
        </view>

        <view class="list-title">
            <text>最近记录</text>
        </view>

        <view v-if="accounts.length === 0" class="empty">
            <text>暂无记录，快去记一笔吧</text>
        </view>

        <view v-else class="account-list">
            <view 
                v-for="group in groupedAccounts" 
                :key="group.date"
                class="date-group"
            >
                <view class="date-header">
                    <text class="date-label">{{ group.dateLabel }}</text>
                    <text class="date-summary">
                        支出 ¥{{ group.expense.toFixed(2) }}
                        <text v-if="group.income > 0"> | 收入 ¥{{ group.income.toFixed(2) }}</text>
                    </text>
                </view>
                <view class="card">
                    <view 
                        v-for="item in group.items" 
                        :key="item.id"
                        class="account-item"
                        @longpress="handleLongPress(item)"
                    >
                        <view class="icon-box" :class="item.type">
                            {{ getCategoryIcon(item.type, item.category) }}
                        </view>
                        <view class="info">
                            <view class="category">{{ getCategoryName(item.type, item.category) }}</view>
                            <view class="remark" v-if="item.remark">{{ item.remark }}</view>
                        </view>
                        <view class="amount" :class="item.type">
                            {{ item.type === 'income' ? '+' : '-' }}¥{{ item.amount.toFixed(2) }}
                        </view>
                    </view>
                </view>
            </view>
        </view>
    </view>
</template>

<script>
import { getAccounts, getStatistics, getCategoryInfo, formatDate } from '@/utils/store.js'

export default {
    data() {
        return {
            accounts: [],
            monthIncome: 0,
            monthExpense: 0,
            balance: 0
        }
    },
    computed: {
        groupedAccounts() {
            const groups = {}
            this.accounts.forEach(account => {
                const date = account.date
                if (!groups[date]) {
                    groups[date] = {
                        date,
                        dateLabel: formatDate(date),
                        items: [],
                        income: 0,
                        expense: 0
                    }
                }
                groups[date].items.push(account)
                if (account.type === 'income') {
                    groups[date].income += account.amount
                } else {
                    groups[date].expense += account.amount
                }
            })
            return Object.values(groups)
        }
    },
    onShow() {
        this.loadData()
    },
    methods: {
        loadData() {
            this.accounts = getAccounts()
            const now = new Date()
            const stats = getStatistics(now.getFullYear(), now.getMonth() + 1)
            this.monthIncome = stats.totalIncome
            this.monthExpense = stats.totalExpense
            this.balance = stats.balance
        },
        getCategoryName(type, categoryId) {
            return getCategoryInfo(type, categoryId).name
        },
        getCategoryIcon(type, categoryId) {
            return getCategoryInfo(type, categoryId).icon
        },
        handleLongPress(item) {
            uni.showActionSheet({
                itemList: ['删除记录'],
                success: () => {
                    uni.showModal({
                        title: '提示',
                        content: '确定要删除这条记录吗？',
                        success: (res) => {
                            if (res.confirm) {
                                const { deleteAccount } = require('@/utils/store.js')
                                deleteAccount(item.id)
                                this.loadData()
                                uni.showToast({ title: '已删除', icon: 'success' })
                            }
                        }
                    })
                }
            })
        }
    }
}
</script>

<style scoped>
.header {
    background: linear-gradient(135deg, #007AFF 0%, #5AC8FA 100%);
    color: #fff;
    margin-bottom: 30rpx;
}

.balance-info {
    text-align: center;
    padding: 40rpx 0 30rpx;
}

.balance-label {
    font-size: 28rpx;
    opacity: 0.9;
    margin-bottom: 10rpx;
}

.balance-amount {
    font-size: 64rpx;
    font-weight: bold;
}

.balance-amount.positive {
    color: #fff;
}

.balance-amount.negative {
    color: #FFD60A;
}

.income-expense {
    display: flex;
    justify-content: space-around;
    padding: 30rpx 0;
    border-top: 1rpx solid rgba(255, 255, 255, 0.3);
}

.income, .expense {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.income .label, .expense .label {
    font-size: 26rpx;
    opacity: 0.9;
    margin-bottom: 8rpx;
}

.income .amount {
    font-size: 36rpx;
    font-weight: 500;
}

.expense .amount {
    font-size: 36rpx;
    font-weight: 500;
}

.list-title {
    font-size: 28rpx;
    color: #666;
    padding: 0 10rpx 20rpx;
}

.empty {
    text-align: center;
    padding: 100rpx 0;
    color: #999;
    font-size: 28rpx;
}

.date-group {
    margin-bottom: 30rpx;
}

.date-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 10rpx 16rpx;
}

.date-label {
    font-size: 28rpx;
    font-weight: 500;
    color: #333;
}

.date-summary {
    font-size: 24rpx;
    color: #999;
}

.account-item {
    display: flex;
    align-items: center;
    padding: 24rpx 0;
}

.account-item:not(:last-child) {
    border-bottom: 1rpx solid #f0f0f0;
}

.icon-box {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36rpx;
    margin-right: 24rpx;
}

.icon-box.income {
    background-color: #E8F5E9;
}

.icon-box.expense {
    background-color: #FFEBEE;
}

.info {
    flex: 1;
}

.category {
    font-size: 30rpx;
    color: #333;
    margin-bottom: 6rpx;
}

.remark {
    font-size: 24rpx;
    color: #999;
}

.amount {
    font-size: 32rpx;
    font-weight: 500;
}

.amount.income {
    color: #34C759;
}

.amount.expense {
    color: #FF3B30;
}
</style>
