import os
import shutil
import subprocess
import sys

def create_deployment_package():
    # Create a temporary directory for packaging
    if os.path.exists('package'):
        shutil.rmtree('package')
    os.makedirs('package')
    
    # Copy application files
    shutil.copytree('src', 'package/src')
    shutil.copy('requirements.txt', 'package/requirements.txt')
    
    # Install dependencies
    subprocess.check_call([
        sys.executable, 
        '-m', 
        'pip', 
        'install', 
        '-r', 
        'requirements.txt',
        '--target', 
        'package'
    ])
    
    # Create the zip file
    if os.path.exists('lambda_function.zip'):
        os.remove('lambda_function.zip')
    
    shutil.make_archive('lambda_function', 'zip', 'package')
    
    # Clean up
    shutil.rmtree('package')

if __name__ == '__main__':
    create_deployment_package()