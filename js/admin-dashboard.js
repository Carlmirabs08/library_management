// Check if user is logged in and is an admin
const user = JSON.parse(sessionStorage.getItem('user'));
if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
}

// Update admin name in header
document.getElementById('adminName').textContent = user.username;

// Fetch dashboard statistics
fetch('/api/admin/stats')
    .then(response => response.json())
    .then(data => {
        document.getElementById('totalBooks').textContent = data.totalBooks;
        document.getElementById('borrowedBooks').textContent = data.borrowedBooks;
        document.getElementById('totalUsers').textContent = data.totalUsers;
        document.getElementById('activeBorrowers').textContent = data.activeBorrowers;
    })
    .catch(error => console.error('Error fetching stats:', error));

// Fetch recent activities
fetch('/api/admin/recent-activities')
    .then(response => response.json())
    .then(activities => {
        const tableBody = document.getElementById('recentActivitiesTable');
        activities.forEach(activity => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${new Date(activity.date).toLocaleDateString()}</td>
                <td>${activity.user}</td>
                <td>${activity.action}</td>
                <td>${activity.book}</td>
            `;
            tableBody.appendChild(row);
        });
    })
    .catch(error => console.error('Error fetching activities:', error));

// Handle logout
document.getElementById('logoutBtn').addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('user');
    window.location.href = 'index.html';
});