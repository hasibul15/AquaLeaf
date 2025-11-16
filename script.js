document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const motorStatusEl = document.getElementById('motor-status');
    const nextWateringEl = document.getElementById('next-watering');
    const lastWateredEl = document.getElementById('last-watered');
    const motorToggle = document.getElementById('motor-toggle');
    const scheduleForm = document.getElementById('schedule-form');
    const notificationEl = document.getElementById('notification');

    // --- App State ---
    let state = {
        motorOn: false,
        lastWatered: 'N/A',
        nextWatering: 'Not Scheduled',
        schedule: {
            time: '',
            frequency: 'daily',
            duration: 0,
            unit: 'seconds'
        }
    };

    // --- Functions ---

    /**
     * Updates the UI based on the current state
     */
    function render() {
        // Motor Status
        motorStatusEl.textContent = state.motorOn ? 'ON' : 'OFF';
        motorStatusEl.className = state.motorOn ? 'status-on' : 'status-off';
        motorToggle.checked = state.motorOn;

        // Dashboard Times
        lastWateredEl.textContent = state.lastWatered;
        nextWateringEl.textContent = state.nextWatering;
    }

    /**
     * Shows a notification message
     * @param {string} message - The message to display
     */
    function showNotification(message) {
        notificationEl.textContent = message;
        notificationEl.classList.add('show');
        setTimeout(() => {
            notificationEl.classList.remove('show');
        }, 3000);
    }

    /**
     * Formats a date object into a readable string
     * @param {Date} date - The date to format
     * @returns {string} - Formatted date string
     */
    function formatDateTime(date) {
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }
    
    /**
     * Simulates turning the motor on or off
     */
    function handleMotorToggle() {
        state.motorOn = motorToggle.checked;

        if (state.motorOn) {
            showNotification('Water motor has been turned ON.');
            // Simulate watering: update last watered time after a delay
            setTimeout(() => {
                if(state.motorOn) { // Check if it's still on
                    state.lastWatered = formatDateTime(new Date());
                    state.motorOn = false; // Simulate it turning off after a manual run
                    showNotification('Manual watering complete. Motor turned OFF.');
                    render();
                }
            }, 5000); // Simulate a 5-second manual watering
        } else {
            showNotification('Water motor has been turned OFF.');
        }
        render();
    }

    /**
     * Handles the schedule form submission
     * @param {Event} e - The form submission event
     */
    function handleScheduleSave(e) {
        e.preventDefault();
        
        const timeInput = document.getElementById('watering-time').value;
        const frequencyInput = document.getElementById('watering-frequency').value;
        const durationInput = document.getElementById('watering-duration').value;
        const unitInput = document.getElementById('duration-unit').value;

        // Validation
        if (!timeInput || !durationInput || durationInput <= 0) {
            showNotification('Please fill in all fields correctly.');
            return;
        }

        // Save schedule to state
        state.schedule = {
            time: timeInput,
            frequency: frequencyInput,
            duration: parseInt(durationInput),
            unit: unitInput
        };

        // Calculate next watering time
        const [hours, minutes] = timeInput.split(':');
        const now = new Date();
        let nextDate = new Date();
        nextDate.setHours(hours, minutes, 0, 0);

        if (nextDate < now) { // If time has already passed today
            if (state.schedule.frequency === 'daily') {
                nextDate.setDate(nextDate.getDate() + 1);
            } else { // weekly
                nextDate.setDate(nextDate.getDate() + 7);
            }
        }
        
        state.nextWatering = formatDateTime(nextDate);

        showNotification(`Schedule saved: Watering ${state.schedule.frequency} for ${state.schedule.duration} ${state.schedule.unit}.`);
        render();
    }


    // --- Event Listeners ---
    motorToggle.addEventListener('change', handleMotorToggle);
    scheduleForm.addEventListener('submit', handleScheduleSave);

    // --- Initial Render ---
    render();
});
