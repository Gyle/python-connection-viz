import os
import json
import pytest
from src.app.visualizer import (
    load_json_data,
    save_json_data,
    add_new_node,
    delete_node,
    rename_node,
    move_node
)

@pytest.fixture
def sample_data():
    return {
        "nodes": [
            {"id": "1", "name": "Me", "classification": "self", "parent_id": None},
            {"id": "2", "name": "Family", "classification": "connection", "parent_id": "1"},
            {"id": "3", "name": "Friends", "classification": "connection", "parent_id": "1"}
        ]
    }

@pytest.fixture
def temp_json_file(tmp_path, sample_data):
    data_file = tmp_path / "test_data.json"
    with open(data_file, 'w', encoding='utf-8') as f:
        json.dump(sample_data, f, indent=2)
    return str(data_file)

def test_load_json_data(temp_json_file, sample_data):
    loaded_data = load_json_data(temp_json_file)
    assert loaded_data == sample_data

def test_save_json_data(tmp_path):
    data_file = str(tmp_path / "test_data.json")
    test_data = {"nodes": [{"id": "1", "name": "Test", "classification": "test", "parent_id": None}]}
    
    save_json_data(data_file, test_data)
    
    with open(data_file, 'r') as f:
        saved_data = json.load(f)
    assert saved_data == test_data

def test_add_new_node(temp_json_file):
    new_node = {"name": "Test Node", "classification": "test", "parent_id": "2"}
    result = add_new_node(str(temp_json_file), new_node)
    loaded_data = load_json_data(str(temp_json_file))
    
    # Since add_new_node may generate a new ID, we check that a new node was added
    assert len(loaded_data["nodes"]) == 4
    # Check that the new node has all the correct attributes except ID
    new_node_data = next(node for node in loaded_data["nodes"] if node["name"] == "Test Node")
    assert new_node_data["classification"] == "test"
    assert new_node_data["parent_id"] == "2"

def test_delete_node(temp_json_file):
    result = delete_node(str(temp_json_file), "3")
    loaded_data = load_json_data(str(temp_json_file))
    assert len(loaded_data["nodes"]) == 2
    assert not any(node["id"] == "3" for node in loaded_data["nodes"])

def test_rename_node(temp_json_file):
    result = rename_node(str(temp_json_file), "2", "New Family Name")
    loaded_data = load_json_data(str(temp_json_file))
    target_node = next(node for node in loaded_data["nodes"] if node["id"] == "2")
    assert target_node["name"] == "New Family Name"

def test_move_node(temp_json_file):
    # Move Friends node to be under Family node
    result = move_node(str(temp_json_file), "3", "2")
    loaded_data = load_json_data(str(temp_json_file))
    moved_node = next(node for node in loaded_data["nodes"] if node["id"] == "3")
    assert moved_node["parent_id"] == "2"