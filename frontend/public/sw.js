// Service Worker for MediTrack+ Medicine Reminders
// This enables push notifications even when the browser tab is in the background

const CACHE_NAME = 'meditrack-v1';

// Install event - cache essential files
self.addEventListener('install', (event) => {
    console.log('MediTrack+ Service Worker: Installing...');
    self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
    console.log('MediTrack+ Service Worker: Activated');
    event.waitUntil(clients.claim());
});

// Listen for push notifications (for future server-side push)
self.addEventListener('push', (event) => {
    console.log('Push notification received:', event);

    if (event.data) {
        const data = event.data.json();

        const options = {
            body: data.body || 'Time to take your medicine!',
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            vibrate: [200, 100, 200, 100, 200],
            tag: data.tag || 'medicine-reminder',
            requireInteraction: true,
            actions: [
                { action: 'take', title: '✓ Taken' },
                { action: 'snooze', title: '⏰ Snooze 10min' }
            ],
            data: data
        };

        event.waitUntil(
            self.registration.showNotification(data.title || '💊 Medicine Reminder', options)
        );
    }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    console.log('Notification clicked:', event.action);
    event.notification.close();

    if (event.action === 'take') {
        // User confirmed they took the medicine
        event.waitUntil(
            clients.matchAll({ type: 'window' }).then((clientList) => {
                // Send message to the app that medicine was taken
                clientList.forEach((client) => {
                    client.postMessage({
                        type: 'MEDICINE_TAKEN',
                        data: event.notification.data
                    });
                });
            })
        );
    } else if (event.action === 'snooze') {
        // Snooze for 10 minutes - schedule another notification
        event.waitUntil(
            new Promise((resolve) => {
                setTimeout(() => {
                    self.registration.showNotification('💊 Medicine Reminder (Snoozed)', {
                        body: event.notification.body,
                        icon: '/favicon.ico',
                        badge: '/favicon.ico',
                        vibrate: [200, 100, 200],
                        requireInteraction: true,
                        tag: 'medicine-reminder-snoozed'
                    });
                    resolve();
                }, 10 * 60 * 1000); // 10 minutes
            })
        );
    } else {
        // Default click - open the app
        event.waitUntil(
            clients.matchAll({ type: 'window' }).then((clientList) => {
                // Focus existing window or open new one
                for (const client of clientList) {
                    if (client.url.includes('/dashboard') && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow('/dashboard');
                }
            })
        );
    }
});

// Handle messages from the main app
self.addEventListener('message', (event) => {
    console.log('Service Worker received message:', event.data);

    if (event.data.type === 'SHOW_NOTIFICATION') {
        const { title, body, tag, data } = event.data;

        self.registration.showNotification(title || '💊 Medicine Reminder', {
            body: body || 'Time to take your medicine!',
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            vibrate: [200, 100, 200, 100, 200],
            tag: tag || 'medicine-reminder',
            requireInteraction: true,
            silent: false,
            actions: [
                { action: 'take', title: '✓ Taken' },
                { action: 'snooze', title: '⏰ Snooze' }
            ],
            data: data
        });
    }
});
