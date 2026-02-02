import { medicineAPI } from './api';

class MedicineNotificationService {
    constructor() {
        this.checkInterval = null;
        this.notifiedMedicines = new Set();
        this.isRunning = false;
        this.serviceWorkerRegistration = null;
    }

    // Register Service Worker for background notifications
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                this.serviceWorkerRegistration = registration;
                console.log('✅ Service Worker registered for push notifications');

                // Listen for messages from service worker
                navigator.serviceWorker.addEventListener('message', (event) => {
                    if (event.data.type === 'MEDICINE_TAKEN') {
                        console.log('Medicine marked as taken:', event.data.data);
                        // Could trigger API call to mark medicine as taken
                    }
                });

                return registration;
            } catch (error) {
                console.error('Service Worker registration failed:', error);
                return null;
            }
        }
        return null;
    }

    // Request notification permission
    async requestPermission() {
        if (!('Notification' in window)) {
            console.warn('This browser does not support notifications');
            return false;
        }

        if (Notification.permission === 'granted') {
            return true;
        }

        if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }

        return false;
    }

    // Show a system notification using Service Worker (works in background)
    async showNotification(medicine, time) {
        if (Notification.permission !== 'granted') {
            console.warn('Notification permission not granted');
            return;
        }

        const title = '💊 Medicine Reminder';
        const body = `Time to take ${medicine.name} (${medicine.dosage})`;
        const tag = `medicine-${medicine.id}-${time}`;

        // Use ServiceWorkerRegistration.showNotification() for system-level notifications
        if (this.serviceWorkerRegistration) {
            try {
                // This is the correct way to show notifications via Service Worker
                await this.serviceWorkerRegistration.showNotification(title, {
                    body: body,
                    icon: '/vite.svg',
                    badge: '/vite.svg',
                    tag: tag,
                    requireInteraction: true,
                    silent: false,
                    vibrate: [200, 100, 200],
                    actions: [
                        { action: 'take', title: '✓ Taken' },
                        { action: 'snooze', title: '⏰ Snooze' }
                    ],
                    data: { medicineId: medicine.id, medicineName: medicine.name }
                });
                console.log('📢 System notification shown via ServiceWorkerRegistration.showNotification()');
            } catch (e) {
                console.log('Service Worker showNotification failed, using direct:', e);
                this.showDirectNotification(title, body, tag, medicine);
            }
        } else {
            // Fallback to direct browser notification
            this.showDirectNotification(title, body, tag, medicine);
        }

        // Play sound
        this.playNotificationSound();

        // Also show in-page toast
        this.showToast(medicine);
    }

    // Show direct browser notification (fallback)
    showDirectNotification(title, body, tag, medicine) {
        const notification = new Notification(title, {
            body: body,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: tag,
            requireInteraction: true,
            silent: false, // Ensure sound plays
        });

        notification.onclick = () => {
            window.focus();
            notification.close();
        };

        // Auto-close after 60 seconds
        setTimeout(() => {
            notification.close();
        }, 60000);
    }

    // Play notification sound
    playNotificationSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // Play two beeps
            const playBeep = (startTime, frequency) => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);

                oscillator.frequency.value = frequency;
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.5, startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

                oscillator.start(startTime);
                oscillator.stop(startTime + 0.3);
            };

            const now = audioContext.currentTime;
            playBeep(now, 880);        // First beep
            playBeep(now + 0.35, 880); // Second beep
            playBeep(now + 0.7, 1100); // Third beep (higher)

        } catch (e) {
            console.log('Could not play notification sound:', e);
        }
    }

    // Format time for display
    formatTime(time) {
        const [hours, minutes] = time.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }

    // Check if it's time for any medicine
    async checkMedicineSchedule() {
        try {
            const response = await medicineAPI.getTodaySchedule();
            const schedule = response.data;

            const now = new Date();
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();

            schedule.forEach((dose) => {
                const [doseHour, doseMinute] = dose.time.split(':').map(Number);
                const doseTimeStr = `${doseHour.toString().padStart(2, '0')}:${doseMinute.toString().padStart(2, '0')}`;

                // Create a unique key for this dose
                const doseKey = `${dose.medicineId}-${doseTimeStr}-${now.toDateString()}`;

                // Check if we should notify (within 1 minute of dose time and not already notified)
                const timeDiff = (currentHour * 60 + currentMinute) - (doseHour * 60 + doseMinute);

                if (timeDiff >= 0 && timeDiff <= 1 && !this.notifiedMedicines.has(doseKey)) {
                    console.log(`⏰ Medicine due: ${dose.name} at ${doseTimeStr}`);
                    this.showNotification(dose, dose.time);
                    this.notifiedMedicines.add(doseKey);
                }
            });

            // Clear old notifications
            this.cleanupOldNotifications();

        } catch (error) {
            console.error('Error checking medicine schedule:', error);
        }
    }

    // Show an in-page toast notification
    showToast(dose) {
        const existingToast = document.querySelector('.medicine-reminder-toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = 'medicine-reminder-toast';
        toast.innerHTML = `
      <div style="
        position: fixed;
        bottom: 24px;
        right: 24px;
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        padding: 20px 28px;
        border-radius: 20px;
        box-shadow: 0 15px 50px rgba(16, 185, 129, 0.5), 0 0 0 1px rgba(255,255,255,0.1);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 16px;
        animation: slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        max-width: 400px;
        min-width: 300px;
      ">
        <div style="
          background: rgba(255,255,255,0.2);
          border-radius: 16px;
          padding: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <span style="font-size: 36px;">💊</span>
        </div>
        <div style="flex: 1;">
          <div style="font-weight: 700; font-size: 18px; margin-bottom: 4px;">Medicine Reminder</div>
          <div style="font-size: 15px; opacity: 0.95;">Time to take <strong>${dose.name}</strong></div>
          <div style="font-size: 13px; opacity: 0.8; margin-top: 2px;">${dose.dosage}</div>
        </div>
        <button onclick="this.closest('.medicine-reminder-toast').remove()" style="
          background: rgba(255,255,255,0.25);
          border: none;
          color: white;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: bold;
          transition: background 0.2s;
        " onmouseover="this.style.background='rgba(255,255,255,0.4)'" onmouseout="this.style.background='rgba(255,255,255,0.25)'">×</button>
      </div>
    `;

        if (!document.getElementById('toast-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-animation-styles';
            style.textContent = `
        @keyframes slideInRight {
          from {
            transform: translateX(120%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `;
            document.head.appendChild(style);
        }

        document.body.appendChild(toast);

        // Remove after 15 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.animation = 'slideInRight 0.3s reverse';
                setTimeout(() => toast.remove(), 300);
            }
        }, 15000);
    }

    // Cleanup old notified medicines
    cleanupOldNotifications() {
        const today = new Date().toDateString();
        const keysToRemove = [];

        this.notifiedMedicines.forEach((key) => {
            if (!key.includes(today)) {
                keysToRemove.push(key);
            }
        });

        keysToRemove.forEach((key) => this.notifiedMedicines.delete(key));
    }

    // Start the notification service
    async start() {
        if (this.isRunning) {
            console.log('Notification service is already running');
            return;
        }

        // Register service worker first
        await this.registerServiceWorker();

        // Request permission
        const hasPermission = await this.requestPermission();

        if (!hasPermission) {
            console.warn('⚠️ Notification permission denied. Medicine reminders will not work.');
        } else {
            console.log('✅ Notification permission granted');
        }

        this.isRunning = true;

        // Check immediately
        this.checkMedicineSchedule();

        // Then check every 30 seconds
        this.checkInterval = setInterval(() => {
            this.checkMedicineSchedule();
        }, 30000);

        console.log('🔔 Medicine notification service started - checking every 30 seconds');
    }

    // Stop the notification service
    stop() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }
        this.isRunning = false;
        console.log('🔕 Medicine notification service stopped');
    }
}

// Create a singleton instance
const notificationService = new MedicineNotificationService();

export default notificationService;
