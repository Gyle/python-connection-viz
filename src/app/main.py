from flask import Blueprint, render_template, jsonify, request, redirect, url_for, flash
from flask_login import login_user, login_required, logout_user, current_user
from .visualizer import visualize_tree, add_new_node, delete_node, rename_node, move_node
from .models import db, User
from mangum import Mangum
import os
import traceback
import json
import sys

# Add the src directory to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

# Create blueprint
bp = Blueprint('main', __name__, 
               static_folder='../static',
               template_folder='../templates')

# Create the Lambda handler
handler = Mangum(bp)

@bp.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('main.index'))
        
    if request.method == 'POST':
        user = User.query.filter_by(username=request.form['username']).first()
        if user and user.check_password(request.form['password']):
            login_user(user)
            return redirect(url_for('main.index'))
        return render_template('login.html', error='Invalid username or password')
        
    return render_template('login.html')

@bp.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('main.login'))

@bp.route('/')
@login_required
def index():
    return render_template('index.html')

@bp.route('/api/data')
@login_required
def get_data():
    try:
        data_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'data', 'sample_data.json')
        print(f"Attempting to load data from: {data_path}")  # Debug print
        
        if not os.path.exists(data_path):
            print(f"Data file not found at: {data_path}")  # Debug print
            return jsonify({"error": "Data file not found"}), 404
            
        return visualize_tree(data_path)
    except Exception as e:
        print(f"Error in get_data route: {str(e)}")  # Debug print
        print(f"Traceback: {traceback.format_exc()}")  # Debug print
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@bp.route('/api/nodes', methods=['POST'])
@login_required
def create_node():
    try:
        data_path = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'sample_data.json')
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'classification', 'parent_id']
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Missing required field: {field}"}), 400
                
        # Validate parent_id is not null or empty
        if data['parent_id'] is None or data['parent_id'] == "":
            return jsonify({"error": "Parent ID cannot be null or empty"}), 400
                
        # Add the new node
        result = add_new_node(data_path, data)
        return jsonify(result)
    except Exception as e:
        print(f"Error in create_node route: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@bp.route('/api/nodes/<node_id>', methods=['DELETE'])
@login_required
def delete_node_route(node_id):
    try:
        data_path = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'sample_data.json')
        result = delete_node(data_path, node_id)
        return jsonify(result)
    except Exception as e:
        print(f"Error in delete_node route: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@bp.route('/api/nodes/<node_id>/rename', methods=['PUT'])
@login_required
def rename_node_route(node_id):
    try:
        data_path = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'sample_data.json')
        data = request.get_json()
        
        # Validate required field
        if 'name' not in data:
            return jsonify({"error": "Missing required field: name"}), 400
            
        # Rename the node
        result = rename_node(data_path, node_id, data['name'])
        return jsonify(result)
    except Exception as e:
        print(f"Error in rename_node route: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@bp.route('/api/nodes/<node_id>/move', methods=['PUT'])
@login_required
def move_node_route(node_id):
    try:
        data_path = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'sample_data.json')
        data = request.get_json()
        
        # Validate required field
        if 'parent_id' not in data:
            return jsonify({"error": "Missing required field: parent_id"}), 400
            
        # Move the node
        result = move_node(data_path, node_id, data['parent_id'])
        return jsonify(result)
    except Exception as e:
        print(f"Error in move_node route: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({"error": f"Server error: {str(e)}"}), 500

