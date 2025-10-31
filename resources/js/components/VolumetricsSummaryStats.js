export default {
  name: 'VolumetricsSummaryStats',
  props: {
    chartData: {
      type: Object,
      required: true
    }
  },
  computed: {
    volumeData() {
      if (!this.chartData.dataPoints) {
        return [];
      }
      const dataPoint = this.chartData.dataPoints.find(dp => dp.label === 'Volumetrics');
      return dataPoint ? dataPoint.data : [];
    },
    totalVolume() {
      if (this.volumeData.length === 0) return 0;
      return this.volumeData.reduce((acc, val) => acc + val, 0);
    },
    avgVolume() {
      if (this.volumeData.length === 0) return 0;
      return Math.round(this.totalVolume / this.volumeData.length);
    },
    minVolume() {
      if (this.volumeData.length === 0) return 0;
      return Math.min(...this.volumeData);
    },
    maxVolume() {
      if (this.volumeData.length === 0) return 0;
      return Math.max(...this.volumeData);
    },
    volumeRange() {
      return this.maxVolume - this.minVolume;
    },
    avgVolumePercent() {
      if (this.maxVolume === 0) return 0;
      return ((this.avgVolume / this.maxVolume) * 100).toFixed(1);
    },
    minVolumePercent() {
      if (this.maxVolume === 0) return 0;
      return ((this.minVolume / this.maxVolume) * 100).toFixed(1);
    }
  },
  template: `
  <div class="pb-3">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <!-- Total Volume -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-purple-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Total Volume</div>
            <div class="w-2 h-2 bg-purple-400 rounded-full shadow-lg shadow-purple-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-purple-300 to-purple-500 bg-clip-text text-transparent">
            {{ totalVolume.toLocaleString() }}
          </div>
          <div class="mt-2 text-xs text-gray-500">
            Records across all days
          </div>
        </div>
      </div>

      <!-- Average Volume -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-blue-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Avg Daily Volume</div>
            <div class="w-2 h-2 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-blue-300 to-blue-500 bg-clip-text text-transparent">
            {{ avgVolume.toLocaleString() }}
          </div>
          <div class="mt-2 h-1 w-full bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full" :style="{ width: avgVolumePercent + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Min Volume -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-cyan-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Min Volume</div>
            <div class="w-2 h-2 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-cyan-300 to-cyan-500 bg-clip-text text-transparent">
            {{ minVolume.toLocaleString() }}
          </div>
          <div class="mt-2 h-1 w-full bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full" :style="{ width: minVolumePercent + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Max Volume -->
      <div class="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-violet-500/30 shadow-xl hover:shadow-lg hover:border-gray-700/50 transition-all duration-300">
        <div class="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent rounded-xl group-hover:opacity-0 transition-opacity duration-300"></div>
        <div class="relative">
          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-400 text-xs font-medium uppercase tracking-wider">Max Volume</div>
            <div class="w-2 h-2 bg-violet-400 rounded-full shadow-lg shadow-violet-400/50"></div>
          </div>
          <div class="text-3xl font-bold bg-gradient-to-br from-violet-300 to-violet-500 bg-clip-text text-transparent">
            {{ maxVolume.toLocaleString() }}
          </div>
          <div class="mt-2 h-1 w-full bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-violet-400 to-violet-500 rounded-full" style="width: 100%"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `
};
