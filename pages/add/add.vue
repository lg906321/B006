<template>
    <view class="container">
        <view class="type-tabs card">
            <view 
                class="tab" 
                :class="{ active: type === 'expense' }"
                @click="type = 'expense'"
            >
                支出
            </view>
            <view 
                class="tab" 
                :class="{ active: type === 'income' }"
                @click="type = 'income'"
            >
                收入
            </view>
        </view>

        <view class="amount-input card">
            <text class="label">金额</text>
            <view class="input-box">
                <text class="symbol">¥</text>
                <input 
                    type="digit" 
                    v-model="amount" 
                    placeholder="0.00"
                    class="amount-input-field"
                    focus
                />
            </view>
        </view>

        <view class="card">
            <view class="field-label">类别</view>
            <view class="category-grid">
                <view 
                    v-for="cat in currentCategories" 
                    :key="cat.id"
                    class="category-item"
                    :class="{ active: category === cat.id }"
                    @click="category = cat.id"
                >
                    <view class="cat-icon">{{ cat.icon }}</view>
                    <text class="cat-name">{{ cat.name }}</text>
                </view>
            </view>
        </view>

        <view class="card">
            <view class="field-row" @click="showDatePicker = true">
                <text class="field-label">日期</text>
                <text class="field-value">{{ date }}</text>
            </view>
            <picker 
                v-if="showDatePicker"
                mode="date" 
                :value="date" 
                @change="onDateChange"
                @cancel="showDatePicker = false"
                :range="dateRange"
            >
                <view></view>
            </picker>
        </view>

        <view class="card">
            <view class="field-label">备注</view>
            <textarea 
                v-model="remark" 
                placeholder="选填，最多100字"
                class="remark-input"
                :maxlength="100"
            />
        </view>

        <button class="save-btn" @click="save">保存</button>
    </view>
</template>

<script>
import { addAccount, categories } from '@/utils/store.js'

export default {
    data() {
        return {
            type: 'expense',
            amount: '',
            category: '',
            date: this.formatToday(),
            remark: '',
            showDatePicker: false
        }
    },
    computed: {
        currentCategories() {
            return categories[this.type]
        },
        dateRange() {
            return []
        }
    },
    watch: {
        type(newType) {
            const cats = categories[newType]
            if (cats.length > 0) {
                this.category = cats[0].id
            }
        }
    },
    created() {
        this.category = categories.expense[0].id
    },
    methods: {
        formatToday() {
            const now = new Date()
            const year = now.getFullYear()
            const month = String(now.getMonth() + 1).padStart(2, '0')
            const day = String(now.getDate()).padStart(2, '0')
            return `${year}-${month}-${day}`
        },
        onDateChange(e) {
            this.date = e.detail.value
            this.showDatePicker = false
        },
        save() {
            const amountNum = parseFloat(this.amount)
            if (!amountNum || amountNum <= 0) {
                uni.showToast({ title: '请输入金额', icon: 'none' })
                return
            }
            if (!this.category) {
                uni.showToast({ title: '请选择类别', icon: 'none' })
                return
            }

            addAccount({
                type: this.type,
                amount: amountNum,
                category: this.category,
                date: this.date,
                remark: this.remark
            })

            uni.showToast({ title: '保存成功', icon: 'success' })
            
            setTimeout(() => {
                this.amount = ''
                this.remark = ''
            }, 500)
        }
    }
}
</script>

<style scoped>
.type-tabs {
    display: flex;
    padding: 8rpx;
    margin-bottom: 20rpx;
}

.tab {
    flex: 1;
    text-align: center;
    padding: 20rpx;
    border-radius: 12rpx;
    font-size: 30rpx;
    color: #666;
    transition: all 0.3s;
}

.tab.active {
    background-color: #007AFF;
    color: #fff;
}

.amount-input {
    margin-bottom: 20rpx;
}

.label {
    font-size: 26rpx;
    color: #666;
    margin-bottom: 16rpx;
}

.input-box {
    display: flex;
    align-items: center;
}

.symbol {
    font-size: 48rpx;
    font-weight: bold;
    color: #333;
    margin-right: 10rpx;
}

.amount-input-field {
    font-size: 64rpx;
    font-weight: bold;
    color: #333;
    flex: 1;
}

.field-label {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 20rpx;
}

.category-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20rpx;
}

.category-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20rpx;
    border-radius: 16rpx;
    background-color: #f8f8f8;
    transition: all 0.3s;
}

.category-item.active {
    background-color: #E3F2FD;
    border: 2rpx solid #007AFF;
}

.cat-icon {
    font-size: 40rpx;
    margin-bottom: 8rpx;
}

.cat-name {
    font-size: 24rpx;
    color: #333;
}

.field-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20rpx 0;
}

.field-value {
    font-size: 30rpx;
    color: #333;
}

.remark-input {
    width: 100%;
    min-height: 160rpx;
    background-color: #f8f8f8;
    border-radius: 12rpx;
    padding: 20rpx;
    font-size: 28rpx;
    box-sizing: border-box;
}

.save-btn {
    background-color: #007AFF;
    color: #fff;
    border-radius: 16rpx;
    padding: 28rpx;
    margin-top: 40rpx;
    font-size: 32rpx;
    font-weight: 500;
}

.save-btn::after {
    border: none;
}
</style>
