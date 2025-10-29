export default {
  name: 'AssertionSummaryStats',
  props: {
    chartData: {
      type: Object,
      required: true
    }
  },
  computed: {
    tableData() {
      const { labels, dataPoints } = this.chartData;

      const recordsPassed = dataPoints.find(dp => dp.label === 'records_passed')?.data || [];
      const recordsFailed = dataPoints.find(dp => dp.label === 'records_failed')?.data || [];
      const rulesPassed = dataPoints.find(dp => dp.label === 'rules_passed')?.data || [];
      const rulesFailed = dataPoints.find(dp => dp.label === 'rules_failed')?.data || [];
      const weightedScore = dataPoints.find(dp => dp.label === 'weighted_score')?.data || [];

      return labels.map((date, index) => {
        const passed = recordsPassed[index] || 0;
        const failed = recordsFailed[index] || 0;
        const score = weightedScore[index] || 0;

        let status = 'Good';
        if (score < 95) status = 'Critical';
        else if (score < 99) status = 'Warning';

        return {
          date,
          recordsPassed: passed,
          recordsFailed: failed,
          totalRecords: passed + failed,
          rulesPassed: rulesPassed[index] || 0,
          rulesFailed: rulesFailed[index] || 0,
          weightedScore: score,
          status
        };
      });
    },
    avgRecordsPassed() {
      const sum = this.tableData.reduce((acc, row) => acc + row.recordsPassed, 0);
      return Math.round(sum / this.tableData.length);
    },
    avgRecordsFailed() {
      const sum = this.tableData.reduce((acc, row) => acc + row.recordsFailed, 0);
      return Math.round(sum / this.tableData.length);
    },
    avgWeightedScore() {
      const sum = this.tableData.reduce((acc, row) => acc + row.weightedScore, 0);
      return (sum / this.tableData.length).toFixed(2);
    },
    passRate() {
      const totalPassed = this.tableData.reduce((acc, row) => acc + row.recordsPassed, 0);
      const totalRecords = this.tableData.reduce((acc, row) => acc + row.totalRecords, 0);
      return ((totalPassed / totalRecords) * 100).toFixed(2);
    }
  },
  template: `
  <div class="pb-3">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <!-- Avg Records Passed -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-green-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Avg Records Passed</div>
            <div class="w-2 h-2 bg-green-400 rounded-full shadow-lg shadow-green-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-green-300 to-green-500 bg-clip-text text-transparent">
            {{ avgRecordsPassed.toLocaleString() }}
          </div>
          <div class="mt-2 h-1 w-full bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full" style="width: 100%"></div>
          </div>
        </div>
      </div>

      <!-- Avg Records Failed -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-red-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Avg Records Failed</div>
            <div class="w-2 h-2 bg-red-400 rounded-full shadow-lg shadow-red-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-red-300 to-red-500 bg-clip-text text-transparent">
            {{ avgRecordsFailed.toLocaleString() }}
          </div>
          <div class="mt-2 h-1 w-full bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-red-400 to-red-500 rounded-full" :style="{ width: Math.min((avgRecordsFailed / avgRecordsPassed * 100), 100) + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Avg Weighted Score -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-purple-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Avg Weighted Score</div>
            <div class="w-2 h-2 bg-purple-400 rounded-full shadow-lg shadow-purple-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-purple-300 to-purple-500 bg-clip-text text-transparent">
            {{ avgWeightedScore }}%
          </div>
          <div class="mt-2 h-1 w-full bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-purple-400 to-purple-500 rounded-full" :style="{ width: avgWeightedScore + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Pass Rate -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-blue-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Pass Rate</div>
            <div class="w-2 h-2 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-blue-300 to-blue-500 bg-clip-text text-transparent">
            {{ passRate }}%
          </div>
          <div class="mt-2 h-1 w-full bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full" :style="{ width: passRate + '%' }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `
};
