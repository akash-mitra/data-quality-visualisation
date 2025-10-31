import axios from 'axios';
import AssertionChart from './AssertionChart.js';
import AssertionSummaryStats from './AssertionSummaryStats.js';
import AssertionTable from './AssertionTable.js';
import VolumetricsChart from './VolumetricsChart.js';
import VolumetricsSummaryStats from './VolumetricsSummaryStats.js';

export default {
  name: 'DashboardApp',
  components: {
    AssertionChart,
    AssertionSummaryStats,
    AssertionTable,
    VolumetricsChart,
    VolumetricsSummaryStats
  },
  data() {
    return {
      activeTab: 'volumetrics',
      assertionData: {
        chartData: {},
        metaData: {}
      },
      volumetricsData: {
        chartData: {},
        metaData: {}
      },
      localStartDate: '',
      localEndDate: '',
      loading: true,
      error: null,
      tabs: [
        { id: 'assertions', label: 'Assertions' },
        { id: 'anomaly', label: 'Anomaly' },
        { id: 'profiles', label: 'Profiles' },
        { id: 'volumetrics', label: 'Volumetrics' }
      ]
    };
  },
  mounted() {
    this.fetchAssertionData();
    this.fetchVolumetricsData();
  },
  methods: {
    async fetchAssertionData() {
      try {
        this.loading = true;
        this.error = null;
        const response = await axios.get('/api/assertion-data');
        this.assertionData = response.data;
        this.localStartDate = response.data.metaData.startDate;
        this.localEndDate = response.data.metaData.endDate;
      } catch (err) {
        this.error = 'Failed to load assertion data. Please try again.';
        console.error('Error fetching assertion data:', err);
      } finally {
        this.loading = false;
      }
    },
    async fetchVolumetricsData() {
      try {
        this.error = null;
        const response = await axios.get('/api/volumetrics-data');
        this.volumetricsData = response.data;
      } catch (err) {
        this.error = 'Failed to load volumetrics data. Please try again.';
        console.error('Error fetching volumetrics data:', err);
      }
    },
    handleDateChange() {
      // In a real application, this would trigger an API call to fetch filtered data
      console.log('Date range changed:', {
        startDate: this.localStartDate,
        endDate: this.localEndDate
      });
      // You can call fetchAssertionData with parameters here later
    },
    setActiveTab(tabId) {
      this.activeTab = tabId;
      // In future, fetch data for the selected tab
      console.log('Active tab changed to:', tabId);
    }
  },
  template: `
  <div class="flex flex-col h-full">
    <!-- Header with Tabs and Date Range Filter -->
    <div class="bg-gray-800 border-b border-gray-700">
      <div class="flex items-center justify-between px-8 py-4 mb-4">
        <h2 class="text-3xl font-bold text-white">Data Quality</h2>

        <!-- Date Range Filter -->
        <div class="flex gap-4">
          <div class="flex items-center">
            <label class="text-gray-300 text-sm mr-2">From:</label>
            <input
              type="date"
              v-model="localStartDate"
              @change="handleDateChange"
              class="bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div class="flex items-center">
            <label class="text-gray-300 text-sm mr-2">To:</label>
            <input
              type="date"
              v-model="localEndDate"
              @change="handleDateChange"
              class="bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="setActiveTab(tab.id)"
          :class="[
            'px-6 py-2 font-medium rounded-t-lg transition-colors',
            activeTab === tab.id
              ? 'bg-gray-900 text-white border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
          ]"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Content Area -->
    <div class="flex-1 overflow-y-auto p-8">
      <div class="max-w-7xl mx-auto">
        <div v-if="loading" class="text-white text-center py-8">
          Loading...
        </div>
        <div v-else-if="error" class="text-red-500 text-center py-8">
          {{ error }}
        </div>
        <template v-else>
          <!-- Assertions Tab Content -->
          <div v-show="activeTab === 'assertions'" class="space-y-6">
            <assertion-summary-stats :chart-data="assertionData.chartData" />
            <assertion-chart
              :chart-data="assertionData.chartData"
              :meta-data="assertionData.metaData"
            />
            <assertion-table :chart-data="assertionData.chartData" />
          </div>

          <!-- Placeholder for other tabs -->
          <div v-show="activeTab === 'anomaly'" class="space-y-6">
            <div class="bg-gray-800 rounded-lg shadow p-6 text-center text-gray-400">
              Anomaly Detection content coming soon...
            </div>
          </div>

          <div v-show="activeTab === 'profiles'" class="space-y-6">
            <div class="bg-gray-800 rounded-lg shadow p-6 text-center text-gray-400">
              Profiling content coming soon...
            </div>
          </div>

          <div v-show="activeTab === 'volumetrics'" class="space-y-6">
            <volumetrics-summary-stats :chart-data="volumetricsData.chartData" />
            <volumetrics-chart
              :chart-data="volumetricsData.chartData"
              :meta-data="volumetricsData.metaData"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
  `
};
