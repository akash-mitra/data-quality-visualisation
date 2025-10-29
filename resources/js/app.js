import './bootstrap';
import { createApp } from 'vue';
import DashboardApp from './components/DashboardApp.js';

const app = createApp({});
app.component('dashboard-app', DashboardApp);
app.mount('#app');
