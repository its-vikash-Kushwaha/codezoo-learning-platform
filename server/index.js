const db = require('./db')();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const registerCourseRoutes = require('./courses');

const app = express();
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const port = process.env.PORT || 3001;
const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET || 'codezoo_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 }
}));
app.use(passport.initialize());
app.use(passport.session());

function formatUser(user) {
    return {
        id: user.id.toString(),
        username: user.username,
        isAdmin: user.is_admin,
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        email: user.email || '',
        mobile: user.mobile || '',
        gender: user.gender || ''
    };
}

async function findGoogleUser(profile) {
    const googleId = profile.id;
    const email = profile.emails?.[0]?.value || '';
    const firstName = profile.name?.givenName || '';
    const lastName = profile.name?.familyName || '';

    const existing = await db.query('SELECT * FROM users WHERE google_id = $1', [googleId]);
    if (existing.rows[0]) return existing.rows[0];

    if (email) {
        const linked = await db.query(
            'UPDATE users SET google_id = $1 WHERE email = $2 AND google_id IS NULL RETURNING *',
            [googleId, email]
        );
        if (linked.rows[0]) return linked.rows[0];
    }

    return { _isNewGoogleUser: true, googleId, email, firstName, lastName };
}

if (googleEnabled) {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback'
    }, (_accessToken, _refreshToken, profile, done) => {
        findGoogleUser(profile).then(user => done(null, user), done);
    }));
}

passport.serializeUser((user, done) => {
    done(null, user._isNewGoogleUser ? user : user.id);
});

passport.deserializeUser((payload, done) => {
    if (payload._isNewGoogleUser) return done(null, payload);
    db.query('SELECT * FROM users WHERE id = $1', [payload])
        .then(({ rows }) => done(null, rows[0] || false), done);
});

function requireGoogleConfig(_req, res, next) {
    if (!googleEnabled) {
        return res.status(503).json({ success: false, message: 'Google sign-in is not configured.' });
    }
    next();
}

app.get('/api/auth/google',
    requireGoogleConfig,
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/api/auth/google/callback',
    requireGoogleConfig,
    passport.authenticate('google', { failureRedirect: clientUrl + '?error=oauth_failed' }),
    (req, res) => {
        const user = req.user;
        const destination = new URL(clientUrl);
        if (user._isNewGoogleUser) {
            const { googleId, email, firstName, lastName } = user;
            destination.searchParams.set('new_google_user', JSON.stringify({ googleId, email, firstName, lastName }));
        } else {
            destination.searchParams.set('oauth_user', JSON.stringify(formatUser(user)));
        }
        res.redirect(destination.toString());
    }
);

async function createUser({ username, passwordHash, firstName, lastName, email, mobile, gender, googleId }) {
    const { rows } = await db.query(
        'WITH new_user AS (' +
        ' INSERT INTO users (username, password_hash, first_name, last_name, email, mobile, gender, google_id)' +
        " VALUES ($1, $2, $3, $4, NULLIF($5, ''), $6, $7, $8) RETURNING *" +
        '), new_progress AS (' +
        " INSERT INTO user_progress (user_id, last_login) SELECT id, (now() AT TIME ZONE 'UTC')::date FROM new_user" +
        ') SELECT * FROM new_user',
        [username, passwordHash, firstName, lastName, email, mobile, gender, googleId]
    );
    return rows[0];
}

app.post('/api/auth/google/complete-profile', async (req, res) => {
    const { googleId, email, username, passwordHash } = req.body;
    if (!googleId || !email || !username || !passwordHash) {
        return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    const pending = req.user;
    if (!pending?._isNewGoogleUser || pending.googleId !== googleId || pending.email !== email) {
        return res.status(401).json({ success: false, message: 'Sign in with Google before completing your profile.' });
    }

    try {
        const user = await createUser({
            ...pending, firstName: req.body.firstName, lastName: req.body.lastName, username, passwordHash
        });
        await new Promise((resolve, reject) => {
            req.logIn(user, error => error ? reject(error) : resolve());
        });
        res.json({ success: true, user: formatUser(user) });
    } catch (error) {
        if (error.code !== '23505') throw error;
        const message = error.constraint === 'users_username_key'
            ? 'Username is already taken. Please choose another.'
            : 'Could not create account. Email may already be registered.';
        res.json({ success: false, message });
    }
});

app.get('/api/auth/me', (req, res) => {
    if (!req.isAuthenticated() || req.user._isNewGoogleUser) {
        return res.status(401).json({ success: false });
    }
    res.json({ success: true, user: formatUser(req.user) });
});

app.post('/api/auth/logout', (req, res) => {
    req.logout(error => {
        if (error) return res.status(500).json({ success: false });
        res.json({ success: true });
    });
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const { rows } = await db.query(
        'SELECT * FROM users WHERE username = $1 AND password_hash = $2', [username, password]
    );
    const user = rows[0];
    if (!user) return res.json({ success: false, message: 'Invalid credentials' });
    await new Promise((resolve, reject) => {
        req.logIn(user, error => error ? reject(error) : resolve());
    });
    res.json({ success: true, user: formatUser(user) });
});

app.post('/api/register', async (req, res) => {
    const { username, passwordHash, firstName, lastName, email, mobile, gender } = req.body;
    if (!username || !passwordHash) {
        return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    try {
        await createUser({ username, passwordHash, firstName, lastName, email, mobile, gender });
        res.json({ success: true, message: 'Registered successfully' });
    } catch (error) {
        if (error.code !== '23505') throw error;
        res.json({ success: false, message: 'Username or email is already taken.' });
    }
});

app.get('/api/progress/:userId', async (req, res) => {
    const { rows } = await db.query(
        'SELECT *, last_login::text AS last_login_date FROM user_progress WHERE user_id = $1', [req.params.userId]
    );
    const data = rows[0];
    if (!data) return res.status(404).json({ message: 'No progress found' });

    res.json({
        userId: data.user_id.toString(),
        points: data.points,
        level: data.level,
        xpToNextLevel: data.xp_to_next_level,
        badges: data.badges,
        rank: data.rank_val,
        streak: data.streak,
        lastLogin: data.last_login_date || '',
        completedSkills: data.completed_skills,
        unlockedAchievements: data.unlocked_achievements
    });
});

app.post('/api/progress', async (req, res) => {
    const { userId, points, level, xpToNextLevel, badges, rank, streak, lastLogin, completedSkills, unlockedAchievements } = req.body;
    const { rowCount } = await db.query(
        'UPDATE user_progress SET points = $1, level = $2, xp_to_next_level = $3, badges = $4,' +
        " rank_val = $5, streak = $6, last_login = NULLIF($7, '')::date, completed_skills = $8, unlocked_achievements = $9" +
        ' WHERE user_id = $10',
        [points, level, xpToNextLevel, badges, rank, streak, lastLogin,
            JSON.stringify(completedSkills), JSON.stringify(unlockedAchievements), userId]
    );
    if (!rowCount) return res.status(404).json({ success: false, message: 'No progress found' });
    res.json({ success: true });
});

app.get('/api/users', async (_req, res) => {
    const { rows } = await db.query(
        'SELECT u.*, up.points, up.level, up.xp_to_next_level, up.streak, up.last_login::text AS last_login,' +
        ' up.completed_skills, up.unlocked_achievements FROM users u LEFT JOIN user_progress up ON u.id = up.user_id'
    );
    res.json(rows.map(user => ({
        ...formatUser(user),
        points: user.points ?? 0,
        level: user.level ?? 1,
        xpToNextLevel: user.xp_to_next_level ?? 100,
        streak: user.streak ?? 0,
        lastLogin: user.last_login || '',
        completedSkills: user.completed_skills || {},
        unlockedAchievements: user.unlocked_achievements || []
    })));
});

app.delete('/api/users/:userId', async (req, res) => {
    const { userId } = req.params;
    const { rowCount } = await db.query('DELETE FROM users WHERE id = $1 AND NOT is_admin', [userId]);
    if (rowCount) return res.json({ success: true, message: 'User deleted successfully.' });

    const { rows } = await db.query('SELECT is_admin FROM users WHERE id = $1', [userId]);
    if (rows[0]?.is_admin) {
        return res.status(403).json({ success: false, message: 'Cannot delete an administrator.' });
    }
    res.status(404).json({ success: false, message: 'User not found.' });
});

app.get('/api/leaderboard', async (_req, res) => {
    const { rows } = await db.query(
        'SELECT u.id, u.username, up.points, up.level, up.streak FROM users u' +
        ' LEFT JOIN user_progress up ON u.id = up.user_id WHERE NOT u.is_admin ORDER BY up.points DESC NULLS LAST'
    );
    res.json(rows.map(user => ({
        id: user.id.toString(),
        username: user.username,
        points: user.points ?? 0,
        level: user.level ?? 1,
        streak: user.streak ?? 0
    })));
});

registerCourseRoutes(app, db, clientUrl);

app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ success: false, message: 'Invalid JSON request.' });
    }
    console.error('CodeZoo API error:', error.code || error.name);
    res.status(500).json({ success: false, message: 'The server could not complete the request.' });
});

async function start() {
    try {
        await db.query('SELECT 1 FROM users LIMIT 0; SELECT 1 FROM user_progress LIMIT 0; SELECT 1 FROM custom_courses LIMIT 0');
        app.listen(port, () => console.log('Server running on port ' + port));
    } catch (error) {
        const detail = error.code === '42P01' ? 'Run npm run db:migrate first.' : error.code || error.name;
        console.error('Could not start with PostgreSQL:', detail);
        process.exitCode = 1;
        await db.end();
    }
}

start();
