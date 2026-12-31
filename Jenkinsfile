//bat -> windows sh-> linus
pipeline {
    agent any

    stages {
        stage('Build frontend') {
            steps {
                dir('frontend') {
                    bat 'npm ci && npm run build'
                }
            }
        }
        stage('Build images') {
            steps {
                bat 'docker build -t backend:1.0 ./Backend'
                bat 'docker build -t frontend:1.0 ./frontend'
            }
        }
        stage('Deploy') {
            steps {
                    withCredentials([file(credentialsId: 'iios-env', variable: 'ENV_FILE')]) {
                                bat 'copy /Y "%ENV_FILE%" .env'
                                bat 'docker compose up -d'
                    }
                }
            }
        }
    }