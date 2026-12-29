const validCourseId = id => typeof id === 'string' && /^custom-[a-zA-Z0-9-]{1,80}$/.test(id);
const strings = (object, keys) => object && keys.every(key => typeof object[key] === 'string');

function validQuestion(question) {
    return strings(question, ['question', 'correctAnswer'])
        && ['multiple-choice', 'true-false', 'fill-in-the-blank'].includes(question.type)
        && Array.isArray(question.options) && question.options.every(option => typeof option === 'string');
}

function validSkill(skill) {
    return strings(skill, ['id', 'title', 'description']) && Array.isArray(skill.lessons)
        && skill.lessons.every(lesson => strings(lesson, ['id', 'title'])
            && (lesson.questions === undefined
                || (Array.isArray(lesson.questions) && lesson.questions.every(validQuestion))));
}

function parseCourse(course) {
    if (!strings(course, ['title', 'description', 'icon', 'age', 'duration', 'color'])
        || !validCourseId(course.id) || !course.title.trim() || !course.description.trim()
        || !['Beginner', 'Intermediate', 'Advanced'].includes(course.difficulty)
        || !Array.isArray(course.skills) || !course.skills.every(validSkill)) {
        return null;
    }

    return {
        ...course,
        lessonsCount: course.skills.reduce((total, skill) => total + skill.lessons.length, 0)
    };
}

module.exports = function registerCourseRoutes(app, db, clientUrl) {
    function requireAdmin(req, res, next) {
        if (!req.isAuthenticated() || req.user._isNewGoogleUser) {
            return res.status(401).json({ message: 'Sign in again as an administrator to manage courses.' });
        }
        if (!req.user.is_admin || (req.get('origin') && req.get('origin') !== clientUrl)) {
            return res.status(403).json({ message: 'Administrator access is required to manage courses.' });
        }
        next();
    }

    app.get('/api/courses', async (_req, res) => {
        const { rows } = await db.query('SELECT content FROM custom_courses ORDER BY created_at, id');
        res.set('Cache-Control', 'no-store').json(rows.map(row => row.content));
    });

    app.post('/api/courses', requireAdmin, async (req, res) => {
        const course = parseCourse(req.body);
        if (!course) return res.status(400).json({ message: 'The course data is invalid.' });

        const { rows } = await db.query(
            'INSERT INTO custom_courses (id, content) VALUES ($1, $2)' +
            ' ON CONFLICT (id) DO UPDATE SET content = custom_courses.content' +
            ' WHERE custom_courses.content = EXCLUDED.content RETURNING content',
            [course.id, course]
        );
        if (!rows[0]) return res.status(409).json({ message: 'A different course already uses this ID.' });
        res.status(201).json(rows[0].content);
    });

    app.put('/api/courses/:id', requireAdmin, async (req, res) => {
        const course = parseCourse(req.body);
        if (!course || course.id !== req.params.id) {
            return res.status(400).json({ message: 'The course data is invalid.' });
        }

        const { rows } = await db.query(
            'UPDATE custom_courses SET content = $2 WHERE id = $1 RETURNING content',
            [course.id, course]
        );
        if (!rows[0]) return res.status(404).json({ message: 'This course no longer exists.' });
        res.json(rows[0].content);
    });

    app.delete('/api/courses/:id', requireAdmin, async (req, res) => {
        if (!validCourseId(req.params.id)) return res.status(400).json({ message: 'Invalid course ID.' });
        await db.query('DELETE FROM custom_courses WHERE id = $1', [req.params.id]);
        res.sendStatus(204);
    });
};
