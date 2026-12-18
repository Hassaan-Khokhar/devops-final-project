pipeline {
    agent any
    environment {
        IMAGE = "alihassaan435/opspulse-3tier:v1"
    }
    stages {
        stage('Checkout') {
            steps { checkout scm }
        }
        stage('Build Docker Image') {
            steps { sh 'docker build -t $IMAGE .' }
        }
        stage('Trivy Security Scan') {
            steps { sh 'trivy image --severity HIGH,CRITICAL $IMAGE || true' }
        }
        stage('Deploy to Kubernetes') {
            steps {
                sh 'kubectl apply -f k8s/postgres.yaml'
                sh 'kubectl apply -f k8s/app.yaml'
            }
        }
        stage('Selenium Test') {
            steps { sh 'python3 tests/selenium_test.py http://172.105.56.164:30080' }
        }
    }
}