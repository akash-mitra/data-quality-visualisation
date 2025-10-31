export default {
  name: 'AssertionChart',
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
      chart: null,
      viewMode: 'rules', // 'rules' or 'score'
      isAnimating: false
    };
  },
  computed: {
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
    this.initChart();
  },
  beforeUnmount() {
    if (this.chart) {
      this.chart.destroy();
    }
  },
  methods: {
    toggleView(mode) {
      if (this.isAnimating) return; // Prevent toggle during animation

      this.viewMode = mode;
      this.isAnimating = true;

      // Destroy and recreate chart when switching views
      if (this.chart) {
        this.chart.destroy();
      }
      this.initChart();
    },

    createGradient(ctx, color1, color2) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, color1);
      gradient.addColorStop(1, color2);
      return gradient;
    },

    getRulesChartOptions() {
      // Calculate dynamic min/max for Failed Records (y-axis)
      const recordsFailedData = this.getMetricData('records_failed');
      const recordValues = recordsFailedData.filter(v => v !== null && v !== undefined);

      let recordsMin = 0;
      let recordsMax = undefined; // Let Chart.js auto-scale by default

      if (recordValues.length > 0) {
        const min = Math.min(...recordValues);
        const max = Math.max(...recordValues);
        const range = max - min;

        // Only apply dynamic scaling if the range is narrow relative to max value
        // (e.g., if values are 50-60, that's a narrow range, but 0-60 is not)
        if (range > 0 && range < max * 0.5) {
          const padding = Math.max(range * 0.15, 1);
          recordsMin = Math.max(0, Math.floor(min - padding));
          recordsMax = Math.ceil(max + padding);
        }
      }

      return {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          onComplete: () => {
            this.isAnimating = false;
          }
        },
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
                label += context.parsed.y;
                // Add axis identifier
                if (context.dataset.yAxisID === 'y') {
                  label += ' (Records)';
                } else if (context.dataset.yAxisID === 'y1') {
                  label += ' (Rules)';
                }
                return label;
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
            position: 'left',
            min: recordsMin,
            max: recordsMax,
            grid: {
              color: '#374151'
            },
            ticks: {
              color: '#d1d5db'
            },
            title: {
              display: true,
              text: 'Failed Records Count',
              color: '#ef4444',
              font: {
                size: 12,
                weight: 'bold'
              }
            }
          },
          y1: {
            type: 'linear',
            position: 'right',
            beginAtZero: true,
            grid: {
              drawOnChartArea: false
            },
            ticks: {
              color: '#d1d5db'
            },
            title: {
              display: true,
              text: 'Rules Count',
              color: '#3b82f6',
              font: {
                size: 12,
                weight: 'bold'
              }
            }
          }
        }
      };
    },

    getScoreChartOptions() {
      // Calculate dynamic min/max for better visualization
      const weightedScoreData = this.getMetricData('weighted_score');
      const values = weightedScoreData.filter(v => v !== null && v !== undefined);

      let suggestedMin = 0;
      let suggestedMax = 100;

      if (values.length > 0) {
        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min;

        // Add padding (10% of range or minimum 0.5%)
        const padding = Math.max(range * 0.1, 0.5);

        suggestedMin = Math.max(0, min - padding);
        suggestedMax = Math.min(100, max + padding);

        // Round to nice numbers for cleaner axis
        suggestedMin = Math.floor(suggestedMin * 10) / 10;
        suggestedMax = Math.ceil(suggestedMax * 10) / 10;
      }

      return {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          onComplete: () => {
            this.isAnimating = false;
          }
        },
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
                label += context.parsed.y.toFixed(2) + '%';
                return label;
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
                return value.toFixed(2) + '%';
              }
            },
            title: {
              display: true,
              text: 'Weighted Score (%)',
              color: '#10b981',
              font: {
                size: 12,
                weight: 'bold'
              }
            }
          }
        }
      };
    },

    // Color scheme options - uncomment the one you want to use
    getColorScheme(ctx) {
      // OPTION 1: Emerald & Rose (Green success, Pink/Rose warning)
      // return {
      //   passed: {
      //     gradient: this.createGradient(ctx, 'rgba(16, 185, 129, 0.9)', 'rgba(16, 185, 129, 0.6)'),
      //     border: 'rgba(16, 185, 129, 1)',
      //     hover: 'rgba(16, 185, 129, 1)',
      //     hoverBorder: 'rgba(52, 211, 153, 1)'
      //   },
      //   failed: {
      //     gradient: this.createGradient(ctx, 'rgba(244, 63, 94, 0.9)', 'rgba(244, 63, 94, 0.6)'),
      //     border: 'rgba(244, 63, 94, 1)',
      //     hover: 'rgba(244, 63, 94, 1)',
      //     hoverBorder: 'rgba(251, 113, 133, 1)'
      //   }
      // };

      // OPTION 2: Cyan & Purple (Modern tech vibe)
      // return {
      //   passed: {
      //     gradient: this.createGradient(ctx, 'rgba(6, 182, 212, 0.9)', 'rgba(6, 182, 212, 0.6)'),
      //     border: 'rgba(6, 182, 212, 1)',
      //     hover: 'rgba(6, 182, 212, 1)',
      //     hoverBorder: 'rgba(34, 211, 238, 1)'
      //   },
      //   failed: {
      //     gradient: this.createGradient(ctx, 'rgba(168, 85, 247, 0.9)', 'rgba(168, 85, 247, 0.6)'),
      //     border: 'rgba(168, 85, 247, 1)',
      //     hover: 'rgba(168, 85, 247, 1)',
      //     hoverBorder: 'rgba(192, 132, 252, 1)'
      //   }
      // };

      // ORIGINAL: Blue & Amber
      return {
        passed: {
          gradient: this.createGradient(ctx, 'rgba(59, 130, 246, 0.9)', 'rgba(59, 130, 246, 0.6)'),
          border: 'rgba(59, 130, 246, 1)',
          hover: 'rgba(59, 130, 246, 1)',
          hoverBorder: 'rgba(147, 197, 253, 1)'
        },
        failed: {
          gradient: this.createGradient(ctx, 'rgba(245, 158, 11, 0.9)', 'rgba(245, 158, 11, 0.6)'),
          border: 'rgba(245, 158, 11, 1)',
          hover: 'rgba(245, 158, 11, 1)',
          hoverBorder: 'rgba(251, 191, 36, 1)'
        }
      };

      // OPTION 4: Violet & Fuchsia (Bold and vibrant)
      // return {
      //   passed: {
      //     gradient: this.createGradient(ctx, 'rgba(139, 92, 246, 0.9)', 'rgba(139, 92, 246, 0.6)'),
      //     border: 'rgba(139, 92, 246, 1)',
      //     hover: 'rgba(139, 92, 246, 1)',
      //     hoverBorder: 'rgba(167, 139, 250, 1)'
      //   },
      //   failed: {
      //     gradient: this.createGradient(ctx, 'rgba(217, 70, 239, 0.9)', 'rgba(217, 70, 239, 0.6)'),
      //     border: 'rgba(217, 70, 239, 1)',
      //     hover: 'rgba(217, 70, 239, 1)',
      //     hoverBorder: 'rgba(232, 121, 249, 1)'
      //   }
      // };

      // OPTION 5: Lime & Pink (Energetic and fun)
      // return {
      //   passed: {
      //     gradient: this.createGradient(ctx, 'rgba(132, 204, 22, 0.9)', 'rgba(132, 204, 22, 0.6)'),
      //     border: 'rgba(132, 204, 22, 1)',
      //     hover: 'rgba(132, 204, 22, 1)',
      //     hoverBorder: 'rgba(163, 230, 53, 1)'
      //   },
      //   failed: {
      //     gradient: this.createGradient(ctx, 'rgba(236, 72, 153, 0.9)', 'rgba(236, 72, 153, 0.6)'),
      //     border: 'rgba(236, 72, 153, 1)',
      //     hover: 'rgba(236, 72, 153, 1)',
      //     hoverBorder: 'rgba(244, 114, 182, 1)'
      //   }
      // };

      // OPTION 6: Sky Blue & Amber (Professional and warm)
      // return {
      //   passed: {
      //     gradient: this.createGradient(ctx, 'rgba(14, 165, 233, 0.9)', 'rgba(14, 165, 233, 0.6)'),
      //     border: 'rgba(14, 165, 233, 1)',
      //     hover: 'rgba(14, 165, 233, 1)',
      //     hoverBorder: 'rgba(56, 189, 248, 1)'
      //   },
      //   failed: {
      //     gradient: this.createGradient(ctx, 'rgba(251, 191, 36, 0.9)', 'rgba(251, 191, 36, 0.6)'),
      //     border: 'rgba(251, 191, 36, 1)',
      //     hover: 'rgba(251, 191, 36, 1)',
      //     hoverBorder: 'rgba(252, 211, 77, 1)'
      //   }
      // };
    },

    initChart() {
      const ctx = this.$refs.chartCanvas.getContext('2d');
      const options = this.viewMode === 'score' ? this.getScoreChartOptions() : this.getRulesChartOptions();

      this.chart = new Chart(ctx, {
        type: 'line',
        data: this.getChartData(ctx),
        options: options
      });
    },
    updateChart() {
      if (this.chart) {
        const ctx = this.$refs.chartCanvas.getContext('2d');
        const newData = this.getChartData(ctx);
        const newOptions = this.viewMode === 'score' ? this.getScoreChartOptions() : this.getRulesChartOptions();

        this.chart.data = newData;
        this.chart.options = newOptions;
        this.chart.update('none'); // Skip animation for smoother transition
      }
    },
    getChartData(ctx) {
      if (this.viewMode === 'score') {
        return this.getScoreChartData(ctx);
      }
      return this.getRulesChartData(ctx);
    },

    getRulesChartData(ctx) {
      const recordsFailedData = this.getMetricData('records_failed');
      const rulesPassedData = this.getMetricData('rules_passed');
      const rulesFailedData = this.getMetricData('rules_failed');

      // Get the active color scheme
      let colors;
      try {
        colors = this.getColorScheme(ctx);
      } catch (e) {
        console.warn('Failed to create color scheme, using defaults', e);
        colors = {
          passed: {
            gradient: 'rgba(59, 130, 246, 0.8)',
            border: 'rgba(59, 130, 246, 1)',
            hover: 'rgba(59, 130, 246, 1)',
            hoverBorder: 'rgba(147, 197, 253, 1)'
          },
          failed: {
            gradient: 'rgba(245, 158, 11, 0.8)',
            border: 'rgba(245, 158, 11, 1)',
            hover: 'rgba(245, 158, 11, 1)',
            hoverBorder: 'rgba(251, 191, 36, 1)'
          }
        };
      }

      return {
        labels: this.chartData.labels,
        datasets: [
          // Stacked bars for Rules (on right Y-axis)
          {
            label: 'Rules Passed',
            data: rulesPassedData,
            type: 'bar',
            backgroundColor: colors.passed.gradient,
            borderColor: colors.passed.border,
            borderWidth: 2,
            borderRadius: 4,
            yAxisID: 'y1',
            stack: 'rules',
            order: 2,
            hoverBackgroundColor: colors.passed.hover,
            hoverBorderColor: colors.passed.hoverBorder,
            hoverBorderWidth: 2
          },
          {
            label: 'Rules Failed',
            data: rulesFailedData,
            type: 'bar',
            backgroundColor: colors.failed.gradient,
            borderColor: colors.failed.border,
            borderWidth: 2,
            borderRadius: 4,
            yAxisID: 'y1',
            stack: 'rules',
            order: 2,
            hoverBackgroundColor: colors.failed.hover,
            hoverBorderColor: colors.failed.hoverBorder,
            hoverBorderWidth: 2
          },
          // Line chart for Failed Records (on left Y-axis)
          {
            label: 'Failed Records',
            data: recordsFailedData,
            type: 'line',
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            fill: false,
            yAxisID: 'y',
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#ef4444',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointHoverBackgroundColor: '#dc2626',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 3,
            order: 1
          }
        ]
      };
    },

    getScoreChartData(ctx) {
      const weightedScoreData = this.getMetricData('weighted_score');

      // Create gradient safely
      let bgColor = 'rgba(16, 185, 129, 0.2)';
      try {
        if (ctx) {
          bgColor = this.createGradient(ctx, 'rgba(16, 185, 129, 0.3)', 'rgba(16, 185, 129, 0.05)');
        }
      } catch (e) {
        console.warn('Failed to create gradient, using solid color', e);
      }

      return {
        labels: this.chartData.labels,
        datasets: [
          {
            label: 'Weighted Score',
            data: weightedScoreData,
            type: 'line',
            borderColor: '#10b981',
            backgroundColor: bgColor,
            borderWidth: 3,
            tension: 0.4,
            fill: true,
            pointRadius: 6,
            pointHoverRadius: 8,
            pointBackgroundColor: '#10b981',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointHoverBackgroundColor: '#059669',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 3
          }
        ]
      };
    },
    getMetricData(metricKey) {
      const dataPoint = this.chartData.dataPoints.find(dp => dp.label === metricKey);
      return dataPoint ? dataPoint.data : [];
    }
  },
  template: `
  <div class="bg-gray-800 rounded-lg shadow p-6">
    <div class="mb-6 flex items-center justify-between">
      <h3 class="text-xl font-semibold text-white">Data Quality Assertions - Time Series</h3>

      <div class="flex gap-2">
        <button
          @click="toggleView('rules')"
          :disabled="isAnimating && viewMode !== 'rules'"
          :class="[
            'px-4 py-2 rounded-md text-sm font-medium transition-colors',
            viewMode === 'rules'
              ? 'bg-blue-600 text-white'
              : isAnimating
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-50'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          ]"
        >
          Rules & Records
        </button>
        <button
          @click="toggleView('score')"
          :disabled="isAnimating && viewMode !== 'score'"
          :class="[
            'px-4 py-2 rounded-md text-sm font-medium transition-colors',
            viewMode === 'score'
              ? 'bg-emerald-600 text-white'
              : isAnimating
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-50'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          ]"
        >
          Weighted Score
        </button>
      </div>
    </div>

    <div class="h-96">
      <canvas ref="chartCanvas"></canvas>
    </div>
  </div>
  `
};
