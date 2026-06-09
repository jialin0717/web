from flask import Flask, request, jsonify, render_template, session, redirect, url_for
import sqlite3
import os
from openai import OpenAI

app = Flask(__name__)
app.secret_key = os.urandom(24)

client = OpenAI(
    api_key="sk-1c4950f8a9134f01858cea85b0fda85d", # 替换为真实的 Key
    base_url="https://api.deepseek.com"

)


# 更改数据库名称，确保是一个全新的、未被锁定的文件
DATABASE = 'database_v3.db'

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """初始化数据库：创建用户表和评论表"""
    conn = get_db_connection()
    conn.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )''')
    conn.execute('''CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        music_id TEXT NOT NULL,
        username TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )''')
    conn.commit()
    conn.close()

# 权限拦截
@app.before_request
def login_required():
    allowed_routes = ['index', 'login_api', 'register_api', 'static']
    if request.endpoint and request.endpoint not in allowed_routes and 'user_id' not in session:
        return redirect(url_for('index'))

# 页面路由
@app.route('/')
def index(): return render_template('index.html')

@app.route('/main')
def main(): return render_template('main.html')
@app.route('/recommend')
def recommend(): return render_template('recommend.html')
@app.route('/player')
def player(): return render_template('player.html')

@app.route('/comments')
def comments_page(): return render_template('comments.html')

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))

# --- API 接口 ---

@app.route('/api/add_comment', methods=['POST'])
def add_comment():
    """提交评论"""
    data = request.json
    uid = session.get('user_id')
    uname = session.get('username')
    mid = data.get('music_id')
    content = data.get('content')

    if not content or not mid:
        return jsonify({"status": "error", "message": "Content or Music ID missing"}), 400

    conn = get_db_connection()
    try:
        conn.execute(
            'INSERT INTO comments (user_id, music_id, username, content) VALUES (?, ?, ?, ?)',
            (uid, mid, uname, content)
        )
        conn.commit()
        return jsonify({"status": "success"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        conn.close()

@app.route('/api/get_comments')
def get_all_comments():
    """获取所有评论"""
    conn = get_db_connection()
    rows = conn.execute('SELECT username, content, music_id, timestamp FROM comments ORDER BY timestamp DESC').fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])

# 注册/登录 API (简略展示逻辑，请保留你原有的加密逻辑)
@app.route('/api/register', methods=['POST'])
def register_api():
    data = request.json
    conn = get_db_connection()
    try:
        conn.execute('INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                     (data['username'], data['email'], data['password']))
        conn.commit()
        return jsonify({"status": "success"})
    except: return jsonify({"status": "error"}), 400
    finally: conn.close()

@app.route('/api/ai_chat', methods=['POST'])
def ai_chat():
    data = request.json
    user_message = data.get('message', '')

    if not user_message:
        return jsonify({"error": "No message"}), 400

    try:
        # 调用 DeepSeek API
        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "You are an AI assistant with a cyberpunk style, named CyberCore."},
                {"role": "user", "content": user_message},
            ],
            stream=False
        )
        
        reply = response.choices[0].message.content
        return jsonify({"reply": reply})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

@app.route('/api/login', methods=['POST'])
def login_api():
    data = request.json
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE email = ? AND password = ?', 
                        (data['email'], data['password'])).fetchone()
    conn.close()
    if user:
        session['user_id'] = user['id']
        session['username'] = user['username']
        return jsonify({"status": "success"})
    return jsonify({"status": "error"}), 401

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)