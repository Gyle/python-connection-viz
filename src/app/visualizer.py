import json
import os
from flask import jsonify

def load_json_data(file_path):
    try:
        path = str(file_path)  # Ensure path is a string
        if not os.path.exists(path):
            raise FileNotFoundError(f"Data file not found at: {path}")
        
        with open(path, 'r', encoding='utf-8-sig') as file:  # Changed to utf-8-sig to handle BOM
            data = json.load(file)
            print(f"Loaded data: {data}")  # Debug print
            return data
    except json.JSONDecodeError as e:
        raise ValueError(f"Invalid JSON format in {path}: {str(e)}")
    except Exception as e:
        raise Exception(f"Error loading data from {path}: {str(e)}")

def save_json_data(file_path, data):
    try:
        path = str(file_path)  # Ensure path is a string
        with open(path, 'w', encoding='utf-8') as file:
            json.dump(data, file, indent=2)
    except Exception as e:
        raise Exception(f"Error saving data to {path}: {str(e)}")

def generate_tree_structure(data):
    try:
        # Validate the data structure
        if not isinstance(data, dict):
            raise ValueError("Data must be a dictionary")
        
        if 'nodes' not in data:
            raise ValueError("Data must contain a 'nodes' key")
        
        if not isinstance(data['nodes'], list):
            raise ValueError("'nodes' must be a list")
        
        # Validate each node
        for node in data['nodes']:
            if not isinstance(node, dict):
                raise ValueError("Each node must be a dictionary")
            
            required_fields = ['id', 'name', 'classification']
            for field in required_fields:
                if field not in node:
                    raise ValueError(f"Node missing required field: {field}")
        
        print(f"Validated data structure: {data}")  # Debug print
        return data
    except Exception as e:
        raise ValueError(f"Error in data structure: {str(e)}")

def add_new_node(file_path, node_data):
    try:
        # Load existing data
        data = load_json_data(file_path)
        
        # Validate parent_id exists in the data
        if node_data['parent_id'] != "1":  # Allow root node as parent
            parent_exists = any(node['id'] == node_data['parent_id'] for node in data['nodes'])
            if not parent_exists:
                raise ValueError(f"Parent node with ID {node_data['parent_id']} does not exist")
        
        # Generate new ID (increment from highest existing ID)
        existing_ids = [int(node['id']) for node in data['nodes']]
        new_id = str(max(existing_ids) + 1)
        
        # Create new node
        new_node = {
            'id': new_id,
            'name': node_data['name'],
            'classification': node_data['classification'],
            'parent_id': node_data['parent_id']
        }
        
        # Add to data
        data['nodes'].append(new_node)
        
        # Save updated data
        save_json_data(file_path, data)
        
        return {'success': True, 'node': new_node}
    except Exception as e:
        raise Exception(f"Error adding new node: {str(e)}")

def delete_node(file_path, node_id):
    try:
        # Load existing data
        data = load_json_data(file_path)
        
        if node_id == "1":
            raise ValueError("Cannot delete root node")
            
        # Function to get all child nodes recursively
        def get_all_children(node_id):
            children = set()
            for node in data['nodes']:
                if node['parent_id'] == node_id:
                    children.add(node['id'])
                    children.update(get_all_children(node['id']))
            return children
            
        # Get all children of the node to be deleted
        children_to_delete = get_all_children(node_id)
        children_to_delete.add(node_id)  # Add the node itself
        
        # Filter out the deleted nodes
        data['nodes'] = [node for node in data['nodes'] if node['id'] not in children_to_delete]
        
        # Save updated data
        save_json_data(file_path, data)
        
        return {
            'success': True,
            'deleted_nodes': list(children_to_delete)
        }
    except Exception as e:
        raise Exception(f"Error deleting node: {str(e)}")

def rename_node(file_path, node_id, new_name):
    try:
        # Load existing data
        data = load_json_data(file_path)
        
        # Find and update the node
        node_found = False
        for node in data['nodes']:
            if node['id'] == node_id:
                node['name'] = new_name
                node_found = True
                break
                
        if not node_found:
            raise ValueError(f"Node with ID {node_id} not found")
        
        # Save updated data
        save_json_data(file_path, data)
        
        return {'success': True, 'node_id': node_id, 'new_name': new_name}
    except Exception as e:
        raise Exception(f"Error renaming node: {str(e)}")

def move_node(file_path, node_id, new_parent_id):
    try:
        # Load existing data
        data = load_json_data(file_path)
        
        # Prevent moving root node
        if node_id == "1":
            raise ValueError("Cannot move root node")
            
        # Validate new_parent_id is not null and exists
        if new_parent_id is None or new_parent_id == "":
            raise ValueError("Parent ID cannot be null or empty")
            
        # Verify new parent exists
        parent_exists = any(node['id'] == new_parent_id for node in data['nodes'])
        if not parent_exists:
            raise ValueError(f"Parent node with ID {new_parent_id} does not exist")
            
        # Prevent creating cycles
        def get_descendants(parent_id):
            descendants = set()
            for node in data['nodes']:
                if node['parent_id'] == parent_id:
                    descendants.add(node['id'])
                    descendants.update(get_descendants(node['id']))
            return descendants
            
        if node_id == new_parent_id or new_parent_id in get_descendants(node_id):
            raise ValueError("Invalid move: would create a cycle")
            
        # Find and update the node
        node_found = False
        for node in data['nodes']:
            if node['id'] == node_id:
                node['parent_id'] = new_parent_id
                node_found = True
                break
                
        if not node_found:
            raise ValueError(f"Node with ID {node_id} not found")
            
        # Save updated data
        save_json_data(file_path, data)
        
        return {'success': True, 'node_id': node_id, 'new_parent_id': new_parent_id}
    except Exception as e:
        raise Exception(f"Error moving node: {str(e)}")

def visualize_tree(file_path):
    try:
        data = load_json_data(file_path)
        return generate_tree_structure(data)
    except Exception as e:
        raise Exception(f"Error visualizing tree: {str(e)}")