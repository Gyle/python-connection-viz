# python-connection-viz

## Overview
The `python-connection-viz` project is a web application that visualizes connections between people in a tree structure using JSON formatted data. Nodes in the tree are colored based on a classification field, providing an intuitive way to understand relationships.

## Project Structure
```
python-connection-viz/
├── src/
│   ├── app/
│   │   ├── __init__.py    # Flask application factory
│   │   ├── main.py        # Route definitions
│   │   ├── models.py      # Database models
│   │   ├── config.py      # Configuration
│   │   └── visualizer.py  # Visualization logic
│   ├── static/
│   │   ├── css/
│   │   │   └── styles.css
│   │   └── js/
│   │       └── visualization.js
│   └── templates/
│       ├── index.html
│       └── login.html
├── data/
│   └── sample_data.json   # Example data
├── .env                   # Environment variables
├── .flaskenv             # Flask configuration
├── requirements.txt
└── run.py                # Application entry point
```

## Prerequisites
- Python 3.7 or higher
- pip (Python package installer)

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd python-connection-viz
   ```

2. **Create and activate a virtual environment:**
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\activate

   # Linux/macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup the data folder:**
   ```bash
   # Create the data directory if it doesn't exist
   mkdir -p data
   
   # Create a sample data file (data/sample_data.json) with this structure:
   {
     "nodes": [
       {
         "id": "1",
         "name": "Me",
         "classification": "self",
         "parent_id": null
       },
       {
         "id": "2",
         "name": "Family",
         "classification": "connection",
         "parent_id": "1"
       }
     ]
   }
   ```
   Note: The `data/` folder is ignored by git to keep your personal connection data private.
   Make sure to create your own `data/sample_data.json` file with your connection data.

5. **Setup environment:**
   Create a `.env` file in the root directory with the following content:
   ```
   SECRET_KEY=your-secret-key-here
   DATABASE_URL=sqlite:///users.db
   ADMIN_PASSWORD=your-secure-password
   ```

6. **Initialize the database:**
   ```bash
   python init_db.py
   ```

7. **Run the application:**
   ```bash
   python run.py
   ```

7. **Access the application:**
   - Open your web browser and navigate to `http://localhost:5000`
   - Login with:
     - Username: `admin`
     - Password: (the value you set in `ADMIN_PASSWORD` in `.env`)

## Features
- Interactive tree visualization using D3.js
- User authentication
- Add/Edit/Delete nodes in the tree
- Color-coded node classification
- Drag-and-drop node repositioning

## Development
- The application uses Flask's Blueprint structure
- SQLAlchemy for database management
- Flask-Login for authentication
- D3.js for visualization

## Testing
To run the tests:
```bash
pytest tests/
```

## Deployment
The application includes configuration for:
- Docker container (see `infrastructure/docker/Dockerfile`)
- AWS deployment via Terraform (see `infrastructure/terraform/main.tf`)

## Troubleshooting
If you encounter issues:
1. Ensure you're in the correct directory (`python-connection-viz`)
2. Verify your virtual environment is activated
3. Check that all environment variables are set correctly
4. Make sure the database is initialized
5. Look for error messages in the terminal

## License
This project is licensed under the MIT License.

## Usage
- Upload your JSON data file to visualize connections.
- The tree structure will be displayed with nodes colored based on their classification.

## Testing
To run the tests, use:
```bash
pytest tests/
```

## Deployment
The application can be deployed on AWS using the Terraform configuration provided in the `infrastructure/terraform/main.tf` file. Additionally, a Dockerfile is available for containerization in `infrastructure/docker/Dockerfile`.

## License
This project is licensed under the MIT License.