from setuptools import setup, find_packages

setup(
    name="python-connection-viz",
    version="1.0.0",
    packages=find_packages(),
    include_package_data=True,
    install_requires=[
        'Flask==2.1.1',
        'Flask-Cors==3.0.10',
        'Flask-Login==0.6.2',
        'Flask-SQLAlchemy==3.0.2',
        'python-dotenv==0.21.1',
        'requests==2.26.0',
        'boto3==1.20.24',
        'bcrypt==4.0.1',
        'SQLAlchemy==1.4.27',
    ],
    extras_require={
        'test': [
            'pytest==6.2.5',
            'pytest-flask==1.2.0',
        ]
    }
)