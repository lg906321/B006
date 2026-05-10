<script>
export default {
    onLaunch: function() {
        console.log('App Launch')
        if (!uni.getStorageSync('accounts')) {
            uni.setStorageSync('accounts', [])
        }
    },
    onShow: function() {
        console.log('App Show')
    },
    onHide: function() {
        console.log('App Hide')
    }
}
</script>

<style>
@import "./uni.scss";
</style>
