// main.js - Application Entry Point
import { initAdmin } from './modules/admin.js';
import { initializeApp } from './modules/app.js';
import { initializeJQueryEnhancements } from './modules/jquery-enhancements.js';
import { initFloatingControls } from './modules/ui/controls.js';
import { setupGlobalErrorHandling } from './modules/error-handler.js';

// Initialize application when DOM is ready
$(document).ready(async function() {
  setupGlobalErrorHandling();
  await initAdmin(); // must finish before the first render
  initializeApp();
  initializeJQueryEnhancements();
  initFloatingControls();

  console.log('✅ Quiz application initialized');
});