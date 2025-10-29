<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

class AssertionDataController extends Controller
{
    /**
     * Get assertion data for dashboard
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        $assertionData = [
            'chartData' => [
                'labels' => ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05', '2024-01-06', '2024-01-07'],
                'dataPoints' => [
                    [
                        'label' => 'records_passed',
                        'data' => [4958, 4994, 4963, 4980, 4975, 4988, 4992]
                    ],
                    [
                        'label' => 'records_failed',
                        'data' => [47, 60, 54, 45, 50, 38, 33]
                    ],
                    [
                        'label' => 'rules_passed',
                        'data' => [1, 1, 1, 1, 1, 1, 2]
                    ],
                    [
                        'label' => 'rules_failed',
                        'data' => [1, 1, 1, 1, 1, 1, 0]
                    ],
                    [
                        'label' => 'weighted_score',
                        'data' => [99.53, 99.4, 99.46, 99.55, 99.50, 99.62, 99.67]
                    ]
                ]
            ],
            'metaData' => [
                'startDate' => '2024-01-01',
                'endDate' => '2024-01-07'
            ]
        ];

        return response()->json($assertionData);
    }
}
