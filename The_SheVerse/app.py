from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from flask_migrate import Migrate
from sqlalchemy import MetaData
from flask_admin import Admin
from flask_admin.contrib.sqla import ModelView # Added missing import
import os 

app = Flask(__name__)

# --- Configuration ---
app.config['SECRET_KEY'] = 'sheverse_secret_nebula_key' 

basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'sheverse.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# --- SQLite Naming Convention ---
convention = {
    "ix": 'ix_%(column_0_label)s',
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s"
}
metadata = MetaData(naming_convention=convention)

db = SQLAlchemy(app, metadata=metadata)
migrate = Migrate(app, db)

# --- Login Manager Setup ---
login_manager = LoginManager(app)
login_manager.login_view = 'login'

# --- Models ---
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True) 
    password = db.Column(db.String(200), nullable=False)

class Story(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    category_id = db.Column(db.String(50)) 
    name = db.Column(db.String(100))
    tag = db.Column(db.String(50))
    summary = db.Column(db.String(255))
    long_story = db.Column(db.Text)
    status = db.Column(db.String(20), default='pending')

class ContactMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    message = db.Column(db.Text, nullable=False)
    date = db.Column(db.DateTime, default=db.func.current_timestamp())

    def __repr__(self):
        return f'<Message from {self.name}>'

# --- Admin Interface Setup ---
# Fixed: Removed 'template_mode' to prevent TypeError
admin = Admin(app, name='SheVerse Admin Panel')

# Add views to the Admin Panel
admin.add_view(ModelView(User, db.session))
admin.add_view(ModelView(Story, db.session))

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# --- Authentication Routes ---

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        user = User.query.filter_by(username=username).first()
        
        if user and check_password_hash(user.password, password):
            login_user(user)
            return redirect(url_for('admin_dashboard'))
        
        flash('Invalid username or password.')
    return render_template('login.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('home'))

@app.route('/signup', methods=['GET', 'POST'])
def admin_signup():
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email') 
        password = request.form.get('password')
        confirm_password = request.form.get('confirm_password')

        if password != confirm_password:
            flash("Security codes do not match. Please try again.")
            return redirect(url_for('admin_signup')) 

        existing_user = User.query.filter_by(username=username).first()
        if existing_user:
            flash("This Commander Identity is already active in the universe.")
            return redirect(url_for('admin_signup'))

        try:
            hashed_pw = generate_password_hash(password, method='pbkdf2:sha256')
            new_user = User(username=username, email=email, password=hashed_pw) 
            db.session.add(new_user)
            db.session.commit()
            flash("Account established! You may now enter the universe.")
            return redirect(url_for('login'))
        except Exception as e:
            db.session.rollback()
            flash("A cosmic error occurred.")
            return redirect(url_for('admin_signup'))

    return render_template('login.html')

# --- Content Routes ---

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/contact')
def contact():
    return render_template('contactus.html')

@app.route('/nominate')
def nominate():
    return render_template('nominate.html')



@app.route('/blog')
def blog():
    approved_stories = Story.query.filter_by(status='approved').all()
    return render_template('blog.html', stories=approved_stories)

@app.route('/story')
def story():
    story_id = request.args.get('id')
    women_data = Story.query.filter_by(category_id=story_id, status='approved').all()
    return render_template('story.html', id=story_id, women=women_data)

@app.route('/suggest', methods=['POST'])
def suggest():
    name = request.form.get('name')
    category = request.form.get('category')
    long_story = request.form.get('long_story')
    tag = request.form.get('tag', 'Community')
    summary = request.form.get('summary', 'Pending Review')

    if not name or not long_story:
        return "Missing data", 400

    new_story = Story(
        category_id=category,
        name=name,
        tag=tag,
        summary=summary,
        long_story=long_story,
        status='pending'
    )
    db.session.add(new_story)
    db.session.commit()
    return "Success", 200

# --- Protected Admin Dashboard ---

@app.route('/admin-panel') # Renamed to avoid conflict with /admin
@app.route('/admin-dashboard')
@login_required
def admin_dashboard():
    # Example queries (adjust to your model names)
    pending_stories = Story.query.filter_by(status='pending').all()
    messages = ContactMessage.query.order_by(ContactMessage.date.desc()).all()
    
    return render_template('admin.html', 
                           stories=pending_stories, 
                           contact_messages=messages)

@app.route('/admin/approve/<int:id>')
@login_required
def approve_story(id):
    story = Story.query.get_or_404(id)
    story.status = 'approved'
    db.session.commit()
    return redirect(url_for('admin_dashboard'))

@app.route('/admin/reject/<int:id>')
@login_required
def reject_story(id):
    story = Story.query.get_or_404(id)
    db.session.delete(story)
    db.session.commit()
    return redirect(url_for('admin_dashboard'))


@app.route('/submit-form', methods=['POST'])
def submit_form():
    name = request.form.get('name')
    email = request.form.get('email')
    message = request.form.get('message')

    if name and email and message:
        new_msg = ContactMessage(name=name, email=email, message=message)
        db.session.add(new_msg)
        db.session.commit()
        return jsonify({"status": "success"}), 200
    
    return jsonify({"status": "error"}), 400
# --- Execution Block ---
if __name__ == '__main__':
    # Fixed: Database initialization must happen within app context
    with app.app_context():
        db.create_all()
    app.run(debug=True)