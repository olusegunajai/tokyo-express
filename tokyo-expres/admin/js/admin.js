/**
 * Tokyo Express CMS - Admin Utilities
 * Shared functions for admin pages
 */

const AdminUtils = (function() {
    'use strict';

    /**
     * Format date to readable string
     */
    function formatDate(dateString, options = {}) {
        const date = new Date(dateString);
        const defaults = {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            ...options
        };
        return date.toLocaleDateString('en-US', defaults);
    }

    /**
     * Format time
     */
    function formatTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Format relative time (e.g., "2 hours ago")
     */
    function timeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60,
            second: 1
        };

        for (const [unit, secondsInUnit] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / secondsInUnit);
            if (interval >= 1) {
                return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
            }
        }
        return 'Just now';
    }

    /**
     * Format number with commas
     */
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    /**
     * Truncate text
     */
    function truncate(str, length = 50) {
        if (str.length <= length) return str;
        return str.substring(0, length) + '...';
    }

    /**
     * Capitalize first letter
     */
    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    /**
     * Generate random color
     */
    function randomColor() {
        const colors = ['#e94560', '#2ed573', '#1e90ff', '#ffa502', '#8e44ad', '#00d2d3'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /**
     * Debounce function
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Throttle function
     */
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Show notification toast
     */
    function showNotification(message, type = 'success', duration = 3000) {
        // Remove existing notifications
        const existing = document.querySelector('.admin-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `admin-notification notification-${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        notification.innerHTML = `
            <span class="notification-icon">${icons[type]}</span>
            <span class="notification-message">${message}</span>
        `;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            background: type === 'success' ? '#2ed573' : type === 'error' ? '#ff4757' : type === 'warning' ? '#ffa502' : '#1e90ff',
            color: 'white',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            zIndex: '9999',
            animation: 'slideIn 0.3s ease',
            fontWeight: '500'
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    /**
     * Show confirmation dialog
     */
    function confirmDialog(message, onConfirm, onCancel) {
        const overlay = document.createElement('div');
        overlay.className = 'confirm-overlay';
        
        overlay.innerHTML = `
            <div class="confirm-dialog">
                <div class="confirm-icon">⚠️</div>
                <h3>Are you sure?</h3>
                <p>${message}</p>
                <div class="confirm-actions">
                    <button class="btn btn-secondary" data-action="cancel">Cancel</button>
                    <button class="btn btn-danger" data-action="confirm">Confirm</button>
                </div>
            </div>
        `;

        Object.assign(overlay.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: '10000'
        });

        const dialog = overlay.querySelector('.confirm-dialog');
        Object.assign(dialog.style, {
            background: '#0a0e27',
            padding: '2rem',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            textAlign: 'center',
            maxWidth: '400px',
            animation: 'scaleIn 0.2s ease'
        });

        overlay.querySelector('[data-action="cancel"]').addEventListener('click', () => {
            overlay.remove();
            if (onCancel) onCancel();
        });

        overlay.querySelector('[data-action="confirm"]').addEventListener('click', () => {
            overlay.remove();
            if (onConfirm) onConfirm();
        });

        document.body.appendChild(overlay);
    }

    /**
     * Show loading spinner
     */
    function showLoading(message = 'Loading...') {
        const overlay = document.createElement('div');
        overlay.id = 'admin-loading';
        overlay.innerHTML = `
            <div class="loading-spinner"></div>
            <p>${message}</p>
        `;
        
        Object.assign(overlay.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            background: 'rgba(10,14,39,0.9)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            zIndex: '99999',
            color: 'white'
        });

        document.body.appendChild(overlay);
    }

    /**
     * Hide loading spinner
     */
    function hideLoading() {
        const overlay = document.getElementById('admin-loading');
        if (overlay) overlay.remove();
    }

    /**
     * Validate email
     */
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    /**
     * Validate required fields
     */
    function validateRequired(formData, fields) {
        const errors = [];
        fields.forEach(field => {
            if (!formData[field] || formData[field].trim() === '') {
                errors.push(`${capitalize(field)} is required`);
            }
        });
        return errors;
    }

    /**
     * Serialize form to object
     */
    function serializeForm(form) {
        const formData = new FormData(form);
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        return data;
    }

    /**
     * Populate form with data
     */
    function populateForm(form, data) {
        Object.keys(data).forEach(key => {
            const field = form.querySelector(`[name="${key}"], #${key}`);
            if (field) {
                field.value = data[key];
            }
        });
    }

    /**
     * Create data table
     */
    function createTable(container, options = {}) {
        const {
            columns = [],
            data = [],
            actions = [],
            onRowClick = null
        } = options;

        const table = document.createElement('table');
        table.className = 'data-table';

        // Header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        columns.forEach(col => {
            const th = document.createElement('th');
            th.textContent = col.label;
            headerRow.appendChild(th);
        });
        if (actions.length) {
            const th = document.createElement('th');
            th.textContent = 'Actions';
            headerRow.appendChild(th);
        }
        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Body
        const tbody = document.createElement('tbody');
        data.forEach(row => {
            const tr = document.createElement('tr');
            if (onRowClick) {
                tr.style.cursor = 'pointer';
                tr.addEventListener('click', () => onRowClick(row));
            }

            columns.forEach(col => {
                const td = document.createElement('td');
                const value = row[col.key];
                td.innerHTML = col.format ? col.format(value, row) : value;
                tr.appendChild(td);
            });

            if (actions.length) {
                const td = document.createElement('td');
                td.className = 'table-actions';
                actions.forEach(action => {
                    const btn = document.createElement('button');
                    btn.className = `btn-icon ${action.class || ''}`;
                    btn.innerHTML = action.icon;
                    btn.title = action.label;
                    btn.onclick = (e) => {
                        e.stopPropagation();
                        action.handler(row);
                    };
                    td.appendChild(btn);
                });
                tr.appendChild(td);
            }

            tbody.appendChild(tr);
        });
        table.appendChild(tbody);

        container.innerHTML = '';
        container.appendChild(table);
    }

    /**
     * Export table to CSV
     */
    function exportToCSV(data, filename = 'export.csv') {
        if (!data.length) return;

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(h => {
                const val = row[h];
                return `"${String(val).replace(/"/g, '""')}"`;
            }).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    /**
     * Copy to clipboard
     */
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            showNotification('Copied to clipboard');
        } catch (err) {
            showNotification('Failed to copy', 'error');
        }
    }

    /**
     * Download file
     */
    function downloadFile(content, filename, type = 'text/plain') {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    /**
     * Parse query parameters
     */
    function getQueryParams() {
        const params = {};
        const searchParams = new URLSearchParams(window.location.search);
        for (let [key, value] of searchParams.entries()) {
            params[key] = value;
        }
        return params;
    }

    /**
     * Update URL without reload
     */
    function updateURL(params) {
        const url = new URL(window.location);
        Object.keys(params).forEach(key => {
            if (params[key] === null || params[key] === undefined) {
                url.searchParams.delete(key);
            } else {
                url.searchParams.set(key, params[key]);
            }
        });
        window.history.pushState({}, '', url);
    }

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        @keyframes scaleIn {
            from { transform: scale(0.9); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 3px solid rgba(255,255,255,0.1);
            border-top-color: #e94560;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);

    // Public API
    return {
        formatDate,
        formatTime,
        timeAgo,
        formatNumber,
        truncate,
        capitalize,
        randomColor,
        debounce,
        throttle,
        showNotification,
        confirmDialog,
        showLoading,
        hideLoading,
        isValidEmail,
        validateRequired,
        serializeForm,
        populateForm,
        createTable,
        exportToCSV,
        copyToClipboard,
        downloadFile,
        getQueryParams,
        updateURL
    };
})();