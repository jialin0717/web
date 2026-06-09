const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const app = express();
const db = new sqlite3.Database(path.join(__dirname, 'users.db'));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(__dirname)); 
app.use(session({
    secret: 'cyber-pulse-2026',
    resave: false,
    saveUninitialized: true
}));

// 初始化数据库：用户表 & 评论表
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, email TEXT UNIQUE, password TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, trackId TEXT, user TEXT, content TEXT, time TEXT)`);
});

// 登录：成功后进入音乐中心
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.get(`SELECT * FROM users WHERE email = ? AND password = ?`, [email, password], (err, user) => {
        if (user) { 
            req.session.user = user; 
            res.redirect('/music-hub.html'); 
        } else { 
            res.send("<script>alert('访问拒绝：凭据无效'); window.history.back();</script>"); 
        }
    });
});

// 接口：获取所有评论
app.get('/api/comments/all', (req, res) => {
    db.all(`SELECT * FROM comments ORDER BY id DESC`, [], (err, rows) => {
        res.json(rows || []);
    });
});

// 接口：获取特定歌曲评论
app.get('/api/comments/:trackId', (req, res) => {
    db.all(`SELECT * FROM comments WHERE trackId = ? ORDER BY id DESC`, [req.params.trackId], (err, rows) => {
        res.json(rows || []);
    });
});

// 接口：发表评论
app.post('/api/comments', (req, res) => {
    const { trackId, content } = req.body;
    const user = req.session.user ? req.session.user.username : '匿名访客';
    const time = new Date().toLocaleString();
    db.run(`INSERT INTO comments (trackId, user, content, time) VALUES (?, ?, ?, ?)`, [trackId, user, content, time], (err) => {
        if (err) return res.status(500).json({error: "数据写入失败"});
        res.json({success: true});
    });
});

app.listen(3000, () => console.log('CyberPulse System Online: Port 3000'));