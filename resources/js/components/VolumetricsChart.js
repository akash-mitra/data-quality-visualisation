export default {
  name: 'VolumetricsChart',
  props: {
    chartData: {
      type: Object,
      required: true
    },
    metaData: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      chart: null
    };
  },
  watch: {
    chartData: {
      handler() {
        this.updateChart();
      },
      deep: true
    }
  },
  mounted() {
    console.log('VolumetricsChart mounted', {
      chartData: this.chartData,
      metaData: this.metaData,
      hasDataPoints: !!this.chartData.dataPoints,
      hasLabels: !!this.chartData.labels
    });

    if (this.chartData.dataPoints && this.chartData.labels) {
      this.initChart();
    } else {
      console.warn('VolumetricsChart: Missing required data for chart initialization');
    }
  },
  beforeUnmount() {
    if (this.chart) {
      this.chart.destroy();
    }
  },
  methods: {
    calculateAverage(volumeData) {
      if (volumeData.length === 0) return 0;
      const sum = volumeData.reduce((acc, val) => acc + val, 0);
      return sum / volumeData.length;
    },

    calculateStdDev(volumeData, mean) {
      if (volumeData.length === 0) return 0;
      const squaredDiffs = volumeData.map(val => Math.pow(val - mean, 2));
      const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / volumeData.length;
      return Math.sqrt(variance);
    },

    calculateZScore(value, mean, stdDev) {
      if (stdDev === 0) return 0;
      return (value - mean) / stdDev;
    },

    calculateIQR(volumeData) {
      if (volumeData.length === 0) return { q1: 0, q3: 0, iqr: 0 };

      const sorted = [...volumeData].sort((a, b) => a - b);
      const q1Index = Math.floor(sorted.length * 0.25);
      const q3Index = Math.floor(sorted.length * 0.75);

      const q1 = sorted[q1Index];
      const q3 = sorted[q3Index];
      const iqr = q3 - q1;

      return { q1, q3, iqr };
    },

    calculateMovingAverage(volumeData, period = 7) {
      if (volumeData.length === 0) return [];

      const movingAverages = [];
      for (let i = 0; i < volumeData.length; i++) {
        const start = Math.max(0, i - period + 1);
        const values = volumeData.slice(start, i + 1);
        const avg = values.reduce((acc, val) => acc + val, 0) / values.length;
        movingAverages.push(avg);
      }
      return movingAverages;
    },

    detectOutliers(volumeData) {
      if (volumeData.length < 5) {
        // Not enough data for meaningful outlier detection
        return volumeData.map(() => ({ isOutlier: false, severity: 'normal', zScore: 0 }));
      }

      const mean = this.calculateAverage(volumeData);
      const stdDev = this.calculateStdDev(volumeData, mean);
      const { q1, q3, iqr } = this.calculateIQR(volumeData);
      const movingAverages = this.calculateMovingAverage(volumeData, 7);

      return volumeData.map((value, index) => {
        const zScore = this.calculateZScore(value, mean, stdDev);
        const absZScore = Math.abs(zScore);

        // Method 1: Z-score (Standard Deviation)
        const stdDevOutlier = absZScore > 2;
        const severStdDevOutlier = absZScore > 3;

        // Method 2: IQR
        const iqrLowerBound = q1 - 1.5 * iqr;
        const iqrUpperBound = q3 + 1.5 * iqr;
        const iqrOutlier = value < iqrLowerBound || value > iqrUpperBound;

        // Method 3: Moving Average (20% deviation threshold)
        const ma = movingAverages[index];
        const maDiff = Math.abs(value - ma) / ma;
        const maOutlier = maDiff > 0.20; // 20% deviation

        // Combine methods: outlier if 2+ methods agree
        const outlierCount = [stdDevOutlier, iqrOutlier, maOutlier].filter(Boolean).length;
        const isOutlier = outlierCount >= 2;

        let severity = 'normal';
        if (severStdDevOutlier) {
          severity = 'severe'; // 3+ standard deviations
        } else if (isOutlier) {
          severity = 'mild'; // 2+ standard deviations or multiple methods agree
        }

        return {
          isOutlier,
          severity,
          zScore,
          methods: {
            stdDev: stdDevOutlier,
            iqr: iqrOutlier,
            movingAvg: maOutlier
          }
        };
      });
    },
    createGradient(ctx, color1, color2) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, color1);
      gradient.addColorStop(1, color2);
      return gradient;
    },

    getChartOptions() {
      // Calculate dynamic min/max for better visualization
      const volumeData = this.getMetricData('Volumetrics');
      const values = volumeData.filter(v => v !== null && v !== undefined);

      let suggestedMin = undefined;
      let suggestedMax = undefined;

      if (values.length > 0) {
        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min;

        // Only apply dynamic scaling if the range is narrow relative to max value
        if (range > 0 && range < max * 0.3) {
          const padding = Math.max(range * 0.15, 1);
          suggestedMin = Math.max(0, Math.floor(min - padding));
          suggestedMax = Math.ceil(max + padding);
        }
      }

      return {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#d1d5db',
              padding: 15,
              usePointStyle: true
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: '#1f2937',
            titleColor: '#f9fafb',
            bodyColor: '#d1d5db',
            borderColor: '#374151',
            borderWidth: 1,
            callbacks: {
              label: function(context) {
                let label = context.dataset.label || '';
                if (label) {
                  label += ': ';
                }
                label += context.parsed.y.toLocaleString();
                label += ' records';
                return label;
              },
              afterLabel: function(context) {
                // Only add outlier info for the Volume dataset (first dataset)
                if (context.datasetIndex === 0 && context.dataset.outlierInfo) {
                  const outlierData = context.dataset.outlierInfo[context.dataIndex];
                  if (!outlierData) return '';

                  const lines = [];

                  if (outlierData.isOutlier) {
                    const severity = outlierData.severity === 'severe' ? '🔴 SEVERE OUTLIER' : '🟠 OUTLIER';
                    lines.push(severity);
                  }

                  const zScore = outlierData.zScore;
                  const zScoreSign = zScore >= 0 ? '+' : '';
                  lines.push(`Z-Score: ${zScoreSign}${zScore.toFixed(2)}σ`);

                  // Show which methods detected it
                  if (outlierData.isOutlier) {
                    const detectedBy = [];
                    if (outlierData.methods.stdDev) detectedBy.push('Std Dev');
                    if (outlierData.methods.iqr) detectedBy.push('IQR');
                    if (outlierData.methods.movingAvg) detectedBy.push('Moving Avg');
                    if (detectedBy.length > 0) {
                      lines.push(`Detected by: ${detectedBy.join(', ')}`);
                    }
                  }

                  return lines;
                }
                return '';
              }
            }
          }
        },
        scales: {
          x: {
            type: 'time',
            time: {
              unit: 'day',
              displayFormats: {
                day: 'MMM dd'
              },
              tooltipFormat: 'MMM dd, yyyy'
            },
            grid: {
              color: '#374151'
            },
            ticks: {
              color: '#d1d5db'
            }
          },
          y: {
            type: 'linear',
            min: suggestedMin,
            max: suggestedMax,
            grid: {
              color: '#374151'
            },
            ticks: {
              color: '#d1d5db',
              callback: function(value) {
                return value.toLocaleString();
              }
            },
            title: {
              display: true,
              text: 'Record Count',
              color: '#8b5cf6',
              font: {
                size: 12,
                weight: 'bold'
              }
            }
          }
        }
      };
    },

    initChart() {
      const ctx = this.$refs.chartCanvas.getContext('2d');
      console.log('Initializing VolumetricsChart', {
        ctx,
        chartData: this.getChartData(ctx)
      });

      this.chart = new Chart(ctx, {
        type: 'line',
        data: this.getChartData(ctx),
        options: this.getChartOptions()
      });

      console.log('VolumetricsChart initialized successfully');
    },

    updateChart() {
      if (this.chart) {
        const ctx = this.$refs.chartCanvas.getContext('2d');
        const newData = this.getChartData(ctx);
        const newOptions = this.getChartOptions();

        this.chart.data = newData;
        this.chart.options = newOptions;
        this.chart.update('none');
      }
    },

    getChartData(ctx) {
      const volumeData = this.getMetricData('Volumetrics');
      const labels = this.chartData.labels || [];

      // Detect outliers
      const outlierInfo = this.detectOutliers(volumeData);

      // Create gradient safely
      let bgColor = 'rgba(139, 92, 246, 0.2)';
      try {
        if (ctx) {
          bgColor = this.createGradient(ctx, 'rgba(139, 92, 246, 0.3)', 'rgba(139, 92, 246, 0.05)');
        }
      } catch (e) {
        console.warn('Failed to create gradient, using solid color', e);
      }

      // Style points based on outlier status
      const pointBackgroundColors = volumeData.map((_, index) => {
        const severity = outlierInfo[index].severity;
        if (severity === 'severe') return '#ef4444'; // Red
        if (severity === 'mild') return '#f97316'; // Orange
        return '#8b5cf6'; // Purple (normal)
      });

      const pointRadius = volumeData.map((_, index) => {
        const severity = outlierInfo[index].severity;
        if (severity === 'severe') return 10;
        if (severity === 'mild') return 8;
        return 6;
      });

      const pointHoverRadius = volumeData.map((_, index) => {
        const severity = outlierInfo[index].severity;
        if (severity === 'severe') return 12;
        if (severity === 'mild') return 10;
        return 8;
      });

      const datasets = [
        {
          label: 'Volume',
          data: volumeData,
          type: 'line',
          borderColor: '#8b5cf6',
          backgroundColor: bgColor,
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointRadius: pointRadius,
          pointHoverRadius: pointHoverRadius,
          pointBackgroundColor: pointBackgroundColors,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointHoverBackgroundColor: pointBackgroundColors,
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 3,
          order: 1,
          outlierInfo: outlierInfo // Store for tooltip access
        }
      ];

      // Add average line and standard deviation boundaries
      if (volumeData.length > 0) {
        const avgValue = this.calculateAverage(volumeData);
        const stdDev = this.calculateStdDev(volumeData, avgValue);

        // Average line
        datasets.push({
          label: `Average (${Math.round(avgValue).toLocaleString()})`,
          data: new Array(labels.length).fill(avgValue),
          type: 'line',
          borderColor: '#10b981',
          borderWidth: 2,
          borderDash: [5, 5],
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 0,
          tension: 0,
          order: 2
        });

        // +2 Standard Deviation line
        datasets.push({
          label: `+2σ (${Math.round(avgValue + 2 * stdDev).toLocaleString()})`,
          data: new Array(labels.length).fill(avgValue + 2 * stdDev),
          type: 'line',
          borderColor: '#f97316',
          borderWidth: 1.5,
          borderDash: [3, 3],
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 0,
          tension: 0,
          order: 3
        });

        // -2 Standard Deviation line
        datasets.push({
          label: `-2σ (${Math.round(avgValue - 2 * stdDev).toLocaleString()})`,
          data: new Array(labels.length).fill(Math.max(0, avgValue - 2 * stdDev)),
          type: 'line',
          borderColor: '#f97316',
          borderWidth: 1.5,
          borderDash: [3, 3],
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 0,
          tension: 0,
          order: 3
        });

        // +3 Standard Deviation line
        datasets.push({
          label: `+3σ (${Math.round(avgValue + 3 * stdDev).toLocaleString()})`,
          data: new Array(labels.length).fill(avgValue + 3 * stdDev),
          type: 'line',
          borderColor: '#ef4444',
          borderWidth: 1.5,
          borderDash: [2, 4],
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 0,
          tension: 0,
          order: 4
        });

        // -3 Standard Deviation line
        datasets.push({
          label: `-3σ (${Math.round(avgValue - 3 * stdDev).toLocaleString()})`,
          data: new Array(labels.length).fill(Math.max(0, avgValue - 3 * stdDev)),
          type: 'line',
          borderColor: '#ef4444',
          borderWidth: 1.5,
          borderDash: [2, 4],
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 0,
          tension: 0,
          order: 4
        });
      }

      return {
        labels: labels,
        datasets: datasets
      };
    },

    getMetricData(metricKey) {
      if (!this.chartData.dataPoints) {
        return [];
      }
      const dataPoint = this.chartData.dataPoints.find(dp => dp.label === metricKey);
      return dataPoint ? dataPoint.data : [];
    }
  },
  template: `
  <div class="bg-gray-800 rounded-lg shadow p-6">
    <div class="mb-6">
      <h3 class="text-xl font-semibold text-white">Volumetrics - Time Series</h3>
      <p class="text-gray-400 text-sm mt-1">Daily record volume with outlier detection</p>
      <div class="flex gap-4 mt-2 text-xs">
        <span class="text-purple-400">● Normal</span>
        <span class="text-orange-400">● Mild Outlier (2σ)</span>
        <span class="text-red-400">● Severe Outlier (3σ)</span>
      </div>
    </div>

    <div class="h-96">
      <canvas ref="chartCanvas"></canvas>
    </div>
  </div>
  `
};
