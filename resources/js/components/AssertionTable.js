export default {
  name: 'AssertionTable',
  props: {
    chartData: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      sortKey: 'date',
      sortOrder: 'desc'
    };
  },
  computed: {
    tableData() {
      const { labels, dataPoints } = this.chartData;

      const recordsPassed = dataPoints.find(dp => dp.label === 'records_passed')?.data || [];
      const recordsFailed = dataPoints.find(dp => dp.label === 'records_failed')?.data || [];
      const rulesPassed = dataPoints.find(dp => dp.label === 'rules_passed')?.data || [];
      const rulesFailed = dataPoints.find(dp => dp.label === 'rules_failed')?.data || [];
      const weightedScore = dataPoints.find(dp => dp.label === 'weighted_score')?.data || [];

      const data = labels.map((date, index) => {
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

      // Apply sorting if a sort key is set
      if (this.sortKey) {
        return data.sort((a, b) => {
          let aVal = a[this.sortKey];
          let bVal = b[this.sortKey];

          // Handle date sorting
          if (this.sortKey === 'date') {
            aVal = new Date(aVal);
            bVal = new Date(bVal);
          }

          if (aVal < bVal) return this.sortOrder === 'asc' ? -1 : 1;
          if (aVal > bVal) return this.sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
      }

      return data;
    }
  },
  methods: {
    sortBy(key) {
      if (this.sortKey === key) {
        // Toggle sort order if clicking same column
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        // Set new sort key and default to ascending
        this.sortKey = key;
        this.sortOrder = 'asc';
      }
    },
    downloadCSV() {
      // CSV headers
      const headers = [
        'Date',
        'Records Passed',
        'Records Failed',
        'Total Records',
        'Rules Passed',
        'Rules Failed',
        'Weighted Score',
        'Status'
      ];

      // Convert table data to CSV rows
      const rows = this.tableData.map(row => [
        row.date,
        row.recordsPassed,
        row.recordsFailed,
        row.totalRecords,
        row.rulesPassed,
        row.rulesFailed,
        row.weightedScore + '%',
        row.status
      ]);

      // Combine headers and rows
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `assertion-data-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  },
  template: `
  <div class="bg-gray-800 rounded-lg shadow p-6">
    <div class="flex justify-between items-center mb-6">
      <h3 class="text-xl font-semibold text-white">Assertion Data - Detailed View</h3>
      <button
        @click="downloadCSV"
        class="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors duration-200"
        title="Download CSV"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
      </button>
    </div>

    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-700">
        <thead class="bg-gray-700">
          <tr>
            <th
              scope="col"
              class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('date')"
            >
              <div class="flex items-center">
                Date
                <span class="ml-2">
                  <svg v-if="sortKey === 'date' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'date' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('recordsPassed')"
            >
              <div class="flex items-center justify-end">
                Records Passed
                <span class="ml-2">
                  <svg v-if="sortKey === 'recordsPassed' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'recordsPassed' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('recordsFailed')"
            >
              <div class="flex items-center justify-end">
                Records Failed
                <span class="ml-2">
                  <svg v-if="sortKey === 'recordsFailed' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'recordsFailed' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('totalRecords')"
            >
              <div class="flex items-center justify-end">
                Total Records
                <span class="ml-2">
                  <svg v-if="sortKey === 'totalRecords' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'totalRecords' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('rulesPassed')"
            >
              <div class="flex items-center justify-end">
                Rules Passed
                <span class="ml-2">
                  <svg v-if="sortKey === 'rulesPassed' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'rulesPassed' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('rulesFailed')"
            >
              <div class="flex items-center justify-end">
                Rules Failed
                <span class="ml-2">
                  <svg v-if="sortKey === 'rulesFailed' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'rulesFailed' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('weightedScore')"
            >
              <div class="flex items-center justify-end">
                Weighted Score
                <span class="ml-2">
                  <svg v-if="sortKey === 'weightedScore' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'weightedScore' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 select-none"
              @click="sortBy('status')"
            >
              <div class="flex items-center justify-center">
                Status
                <span class="ml-2">
                  <svg v-if="sortKey === 'status' && sortOrder === 'asc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
                  </svg>
                  <svg v-else-if="sortKey === 'status' && sortOrder === 'desc'" class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/>
                  </svg>
                </span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="bg-gray-800 divide-y divide-gray-700">
          <tr v-for="(row, index) in tableData" :key="index" class="hover:bg-gray-700">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
              {{ row.date }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right text-green-400">
              {{ row.recordsPassed.toLocaleString() }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right text-red-400">
              {{ row.recordsFailed.toLocaleString() }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-300">
              {{ row.totalRecords.toLocaleString() }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right text-blue-400">
              {{ row.rulesPassed }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right text-orange-400">
              {{ row.rulesFailed }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right text-purple-400">
              {{ row.weightedScore }}%
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-center">
              <span
                :class="[
                  'px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                  row.status === 'Good'
                    ? 'bg-green-900 text-green-300'
                    : row.status === 'Warning'
                    ? 'bg-yellow-900 text-yellow-300'
                    : 'bg-red-900 text-red-300'
                ]"
              >
                {{ row.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
};
