//bat -> windows sh-> linux/docker
pipeline {
    agent any

    stages {
        stage('Build frontend') {
            steps {
                dir('frontend') {
                    sh 'npm ci && npm run build'
                }
            }
        }
        stage('Build images') {
            steps {
                sh 'docker build -t backend:1.0 ./Backend'
                sh 'docker build -t frontend:1.0 ./frontend'
            }
        }
        stage('Deploy') {
            steps {
                withCredentials([file(credentialsId: 'iios-env', variable: 'ENV_FILE')]) {
                    sh 'cp "$ENV_FILE" .env'
                    sh 'docker compose up -d'
                }
            }
        }
    }
}