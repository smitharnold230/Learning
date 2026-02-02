import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import notificationService from '../services/notificationService';

/**
 * NotificationManager Component
 * 
 * This component manages the medicine notification service.
 * It starts the service when the user is authenticated and 
 * runs continuously in the background, checking for medicine
 * reminders every 30 seconds.
 * 
 * The service will show notifications even if the user navigates
 * to different pages, as long as this component is mounted.
 */
const NotificationManager = () => {
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            // Start the notification service when user is logged in
            notificationService.start();
            console.log('🔔 Medicine notification service started');
        } else {
            // Stop the service when user logs out
            notificationService.stop();
            console.log('🔕 Medicine notification service stopped');
        }

        // Cleanup on unmount
        return () => {
            notificationService.stop();
        };
    }, [isAuthenticated]);

    // This component doesn't render anything visible
    return null;
};

export default NotificationManager;
