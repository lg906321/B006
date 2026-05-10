const EXPENSE_CATEGORIES = [
    { id: 'food', name: '餐饮', icon: '🍜' },
    { id: 'transport', name: '交通', icon: '🚗' },
    { id: 'shopping', name: '购物', icon: '🛒' },
    { id: 'entertainment', name: '娱乐', icon: '🎮' },
    { id: 'medical', name: '医疗', icon: '💊' },
    { id: 'education', name: '教育', icon: '📚' },
    { id: 'housing', name: '住房', icon: '🏠' },
    { id: 'other', name: '其他', icon: '📦' }
]

const INCOME_CATEGORIES = [
    { id: 'salary', name: '工资', icon: '💰' },
    { id: 'bonus', name: '奖金', icon: '🎁' },
    { id: 'investment', name: '投资', icon: '📈' },
    { id: 'parttime', name: '兼职', icon: '💼' },
    { id: 'other', name: '其他', icon: '📦' }
]

export const categories = {
    expense: EXPENSE_CATEGORIES,
    income: INCOME_CATEGORIES
}

export function getAccounts() {
    const accounts = uni.getStorageSync('accounts') || []
    return accounts.sort((a, b) => b.id - a.id)
}

export function addAccount(account) {
    const accounts = uni.getStorageSync('accounts') || []
    const newId = accounts.length > 0 ? Math.max(...accounts.map(a => a.id)) + 1 : 1
    const newAccount = {
        ...account,
        id: newId,
        createTime: Date.now()
    }
    accounts.push(newAccount)
    uni.setStorageSync('accounts', accounts)
    return newAccount
}

export function deleteAccount(id) {
    const accounts = uni.getStorageSync('accounts') || []
    const newAccounts = accounts.filter(a => a.id !== id)
    uni.setStorageSync('accounts', newAccounts)
}

export function getStatistics(year, month) {
    const accounts = getAccounts()
    const filtered = accounts.filter(a => {
        const date = new Date(a.date)
        return date.getFullYear() === year && (date.getMonth() + 1) === month
    })

    let totalIncome = 0
    let totalExpense = 0
    const incomeByCategory = {}
    const expenseByCategory = {}

    filtered.forEach(account => {
        if (account.type === 'income') {
            totalIncome += account.amount
            incomeByCategory[account.category] = (incomeByCategory[account.category] || 0) + account.amount
        } else {
            totalExpense += account.amount
            expenseByCategory[account.category] = (expenseByCategory[account.category] || 0) + account.amount
        }
    })

    return {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
        incomeByCategory,
        expenseByCategory
    }
}

export function getCategoryInfo(type, categoryId) {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
    return list.find(c => c.id === categoryId) || { name: '未知', icon: '❓' }
}

export function formatDate(dateStr) {
    const date = new Date(dateStr)
    const today = new Date()
    const isToday = date.toDateString() === today.toDateString()
    
    if (isToday) {
        return '今天'
    }
    
    return `${date.getMonth() + 1}月${date.getDate()}日`
}
