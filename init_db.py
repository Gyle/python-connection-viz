import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Get the absolute path to the project root
project_root = Path(__file__).parent
src_path = project_root / 'src'

# Add the src directory to Python path
sys.path.insert(0, str(src_path))

# Load environment variables
load_dotenv()

from src.app import create_app, db
from src.app.models import User

# Create the Flask application
app = create_app()

def init_db():
    with app.app_context():
        # Create tables
        db.create_all()
        
        # Check if admin user exists
        admin = User.query.filter_by(username='admin').first()
        if not admin:
            # Get admin password from environment
            admin_password = os.getenv('ADMIN_PASSWORD')
            if not admin_password:
                print("Error: ADMIN_PASSWORD not set in .env file")
                return
                
            # Create admin user
            admin = User(username='admin')
            admin.set_password(admin_password)
            db.session.add(admin)
            db.session.commit()
            print("Admin user created successfully!")
        else:
            # Update admin password if it exists
            admin_password = os.getenv('ADMIN_PASSWORD')
            if not admin_password:
                print("Error: ADMIN_PASSWORD not set in .env file")
                return
            
            admin.set_password(admin_password)
            db.session.commit()
            print("Admin user password updated successfully!")

if __name__ == '__main__':
    init_db()