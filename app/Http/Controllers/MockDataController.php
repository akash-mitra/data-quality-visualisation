<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

class MockDataController extends Controller
{
    /**
     * Get assertion data for dashboard
     *
     * @return JsonResponse
     */
    public function assertion(): JsonResponse
    {
        $assertionData = [
            'chartData' => [
                'labels' => ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05', '2024-01-06', '2024-01-07', '2024-01-08', '2024-01-09', '2024-01-10', '2024-01-11', '2024-01-12', '2024-01-13', '2024-01-14'],
                'dataPoints' => [
                    [
                        'label' => 'records_passed',
                        'data' => [4958, 4994, 4963, 4980, 4975, 4988, 4992, 4985, 4990, 4978, 4995, 4982, 4987, 4993]
                    ],
                    [
                        'label' => 'records_failed',
                        'data' => [47, 60, 54, 45, 50, 38, 33, 40, 35, 48, 30, 43, 38, 32]
                    ],
                    [
                        'label' => 'rules_passed',
                        'data' => [1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 2, 2, 2, 2]
                    ],
                    [
                        'label' => 'rules_failed',
                        'data' => [1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0]
                    ],
                    [
                        'label' => 'weighted_score',
                        'data' => [99.53, 99.4, 99.46, 99.55, 99.50, 99.62, 99.67, 99.60, 99.65, 99.52, 99.70, 99.57, 99.62, 99.68]
                    ]
                ]
            ],
            'metaData' => [
                'startDate' => '2024-01-01',
                'endDate' => '2024-01-14'
            ]
        ];

        return response()->json($assertionData);
    }

    public function volumetrics(): JsonResponse
    {
        $volumetricsData = [
            'chartData' => [
                'labels' => [
                    '2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05',
                    '2024-01-06', '2024-01-07', '2024-01-08', '2024-01-09', '2024-01-10',
                    '2024-01-11', '2024-01-12', '2024-01-13', '2024-01-14', '2024-01-15',
                    '2024-01-16', '2024-01-17', '2024-01-18', '2024-01-19', '2024-01-20'
                ],
                'dataPoints' => [
                    [
                        'label' => 'Volumetrics',
                        'data' => [
                            5000,  // Normal
                            5020,  // Normal
                            4980,  // Normal
                            5010,  // Normal
                            5005,  // Normal
                            4990,  // Normal
                            7500,  // Mild outlier (spike)
                            5015,  // Normal
                            4995,  // Normal
                            5000,  // Normal
                            2000,  // Severe outlier (drop)
                            4980,  // Normal
                            5010,  // Normal
                            5005,  // Normal
                            4990,  // Normal
                            5020,  // Normal
                            8000,  // Severe outlier (huge spike)
                            5000,  // Normal
                            4985,  // Normal
                            5010   // Normal
                        ]
                    ]
                ]
            ],
            'metaData' => [
                'startDate' => '2024-01-01',
                'endDate' => '2024-01-20'
            ]
        ];

        return response()->json($volumetricsData);
    }
}
