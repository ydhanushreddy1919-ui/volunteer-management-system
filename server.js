const express = require('express');
const fs      = require('fs');
const cors    = require('cors');
const path    = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ✅ Data file path
const DATA_FILE = 'data.json';

// ✅ Initialize data file if not exists
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({
        users: [],
        projects: [],
        applications: []
    }));
}

// ✅ Helper functions
function readData() {
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ==================== AUTH ====================

// REGISTER
app.post('/api/register', (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return res.json({ success: false, message: 'All fields required' });
    }

    const data = readData();

    // Check if email exists
    const exists = data.users.find(u => u.email === email);
    if (exists) {
        return res.json({ success: false, message: 'Email already exists' });
    }

    // Add user
    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        role: role || 'volunteer'
    };

    data.users.push(newUser);
    writeData(data);

    res.json({ success: true, message: 'Registered successfully!' });
});

// LOGIN
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const data = readData();

    const user = data.users.find(u => u.email === email && u.password === password);

    if (!user) {
        return res.json({ success: false, message: 'Wrong email or password' });
    }

    res.json({
        success: true,
        token: 'token_' + user.id,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
});

// ==================== PROJECTS ====================

// GET ALL PROJECTS
app.get('/api/projects', (req, res) => {
    const data = readData();
    res.json(data.projects);
});

// ADD PROJECT
app.post('/api/projects', (req, res) => {
    const { title, description, location, date } = req.body;
    const data = readData();

    const newProject = {
        id: Date.now(),
        title,
        description,
        location,
        date,
        status: 'open'
    };

    data.projects.push(newProject);
    writeData(data);

    res.json({ success: true, message: 'Project added!' });
});

// ==================== APPLICATIONS ====================

// APPLY TO PROJECT
app.post('/api/apply/:projectId', (req, res) => {
    const projectId = parseInt(req.params.projectId);
    const { volunteerId } = req.body;
    const data = readData();

    // Check if already applied
    const exists = data.applications.find(
        a => a.volunteer_id === volunteerId && a.project_id === projectId
    );

    if (exists) {
        return res.json({ success: false, message: 'Already applied!' });
    }

    data.applications.push({
        id: Date.now(),
        volunteer_id: volunteerId,
        project_id: projectId,
        status: 'pending'
    });

    writeData(data);
    res.json({ success: true, message: 'Applied successfully!' });
});

// GET APPLICATIONS
app.get('/api/applications', (req, res) => {
    const data = readData();

    const applications = data.applications.map(a => {
        const user    = data.users.find(u => u.id === a.volunteer_id);
        const project = data.projects.find(p => p.id === a.project_id);
        return {
            id: a.id,
            volunteer: user ? user.name : 'Unknown',
            project: project ? project.title : 'Unknown',
            status: a.status
        };
    });

    res.json(applications);
});

// START SERVER
app.listen(5000, () => {
    console.log('✅ Server started → http://localhost:5000');
});