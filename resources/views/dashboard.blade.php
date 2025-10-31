<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chartjs-adapter-date-fns@3/dist/chartjs-adapter-date-fns.bundle.min.js"></script>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-gray-900">
    <div id="app" class="flex h-screen">
        <!-- Left Column - Menu -->
        <aside class="w-64 bg-gray-800 shadow-lg">
            <div class="p-6">
                <h1 class="text-2xl font-bold text-white">Dashboard</h1>
            </div>
            <nav class="mt-6">
                <a href="#" class="block px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white">
                    <span class="font-medium">Home</span>
                </a>
                <a href="#" class="block px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white">
                    <span class="font-medium">Analytics</span>
                </a>
                <a href="#" class="block px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white">
                    <span class="font-medium">Reports</span>
                </a>
                <a href="#" class="block px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white">
                    <span class="font-medium">Settings</span>
                </a>
            </nav>
        </aside>

        <!-- Right Column - Main Content -->
        <main class="flex-1 overflow-y-auto bg-gray-900">
            <dashboard-app></dashboard-app>
        </main>
    </div>
</body>
</html>
