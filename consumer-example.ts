import {
    Consumer,
    JoinPoint,
    plugins,
    PolarisRuleRouter,
    PolarisNearbyRouter,
    WRRLoadBalancer
} from '@tencent/polaris';

// 定义服务信息
const namespace = 'Production';
const service = '65026305:65536';

// 创建 Consumer 实例
// const consumer = new Consumer({
//     [plugins.PluginType.ServiceRouter]: [
//         // 默认使用 PolarisRuleRouter，PolarisNearbyRouter
//         new PolarisRuleRouter(),
//         new PolarisNearbyRouter()
//     ],
//     // 默认使用 WRLoadBalancer
//     [plugins.PluginType.LoadBalancer]: new WRRLoadBalancer()
// }, {
//     joinPoint: JoinPoint.USA
// });


const startTime = Date.now();
const consumer = new Consumer({
    [plugins.PluginType.ServiceRouter]: [
        // 默认使用 PolarisRuleRouter，PolarisNearbyRouter
        new PolarisRuleRouter(),
        new PolarisNearbyRouter()
    ],
    // 默认使用 WRLoadBalancer
    [plugins.PluginType.LoadBalancer]: new WRRLoadBalancer()
});


// 使用 async/await 进行服务调用
(async () => {
    try {
        console.log(`[${new Date().toISOString()}] 开始调用 consumer.select...`);

        const startTime = Date.now();

        // 调用 select 方法
        const selectRsp = await consumer.select(namespace, service);

        const endTime = Date.now();
        const duration = endTime - startTime;

        console.log(`[${new Date().toISOString()}] consumer.select execution time: ${duration}ms`);

        // 处理选择结果
        if (selectRsp) {
            const { instance } = selectRsp;
            console.log('\n✅ 成功获取服务实例:');
            console.log(`   - 地址: ${instance.host}:${instance.port}`);
            // console.log(`   - 实例ID: ${instance.id}`);
            // console.log(`   - 版本: ${instance.version || 'N/A'}`);
            // console.log(`   - 静态权重: ${instance.staticWeight}`);
            // console.log(`   - 动态权重: ${instance.dynamicWeight}`);
            // console.log(`   - 健康状态: ${instance.healthy ? '健康' : '不健康'}`);
            // console.log(`   - 状态: ${instance.status}`);
            // console.log(`   - 是否隔离: ${instance.isIsolated ? '是' : '否'}`);

            // 上报调用结果
            // selectRsp.update(true);
            // console.log('\n✅ 已上报调用结果');
        } else {
            console.log('\n❌ 未能获取到服务实例');
            console.log('   提示: 服务可能不存在或没有可用的实例');
        }

    } catch (error) {
        console.error('\n❌ 发生错误:');
        console.error(error);
    } finally {
        // 销毁 Consumer
        console.log('\n正在关闭 Consumer...');
        await consumer.dispose();
        console.log('✅ Consumer 已关闭');
    }
})();
