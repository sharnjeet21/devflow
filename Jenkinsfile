pipeline {
    agent any

    environment {
        DOCKER_HUB_CREDENTIALS = credentials('dockerhub-credentials')
        DOCKER_HUB_USERNAME    = 'yourdockerhubusername'
        IMAGE_TAG              = "${env.BUILD_NUMBER}"
        GIT_REPO               = 'https://github.com/yourusername/devflow.git'
    }

    stages {

        stage('Checkout') {
            steps {
                echo '📥 Checking out source code...'
                git branch: 'main', url: "${GIT_REPO}"
            }
        }

        stage('Lint & Validate') {
            parallel {
                stage('Frontend Lint') {
                    steps {
                        dir('frontend') {
                            sh 'npm ci'
                            sh 'npm run lint'
                        }
                    }
                }
                stage('Auth Service Lint') {
                    steps {
                        dir('services/auth-service') {
                            sh 'npm ci'
                            sh 'npx tsc --noEmit'
                        }
                    }
                }
                stage('API Gateway Lint') {
                    steps {
                        dir('services/api-gateway') {
                            sh 'npm ci'
                            sh 'npx tsc --noEmit'
                        }
                    }
                }
            }
        }

        stage('Build Docker Images') {
            parallel {
                stage('Build Frontend') {
                    steps {
                        echo '🏗️ Building Frontend image...'
                        sh "docker build -t ${DOCKER_HUB_USERNAME}/devflow-frontend:${IMAGE_TAG} ./frontend"
                        sh "docker tag ${DOCKER_HUB_USERNAME}/devflow-frontend:${IMAGE_TAG} ${DOCKER_HUB_USERNAME}/devflow-frontend:latest"
                    }
                }
                stage('Build Auth Service') {
                    steps {
                        echo '🏗️ Building Auth Service image...'
                        sh "docker build -t ${DOCKER_HUB_USERNAME}/devflow-auth:${IMAGE_TAG} ./services/auth-service"
                        sh "docker tag ${DOCKER_HUB_USERNAME}/devflow-auth:${IMAGE_TAG} ${DOCKER_HUB_USERNAME}/devflow-auth:latest"
                    }
                }
                stage('Build API Gateway') {
                    steps {
                        echo '🏗️ Building API Gateway image...'
                        sh "docker build -t ${DOCKER_HUB_USERNAME}/devflow-gateway:${IMAGE_TAG} ./services/api-gateway"
                        sh "docker tag ${DOCKER_HUB_USERNAME}/devflow-gateway:${IMAGE_TAG} ${DOCKER_HUB_USERNAME}/devflow-gateway:latest"
                    }
                }
                stage('Build Metrics Service') {
                    steps {
                        echo '🏗️ Building Metrics Service image...'
                        sh "docker build -t ${DOCKER_HUB_USERNAME}/devflow-metrics:${IMAGE_TAG} ./services/metrics-service"
                        sh "docker tag ${DOCKER_HUB_USERNAME}/devflow-metrics:${IMAGE_TAG} ${DOCKER_HUB_USERNAME}/devflow-metrics:latest"
                    }
                }
            }
        }

        stage('Push to Docker Hub') {
            steps {
                echo '📤 Pushing images to Docker Hub...'
                sh "echo ${DOCKER_HUB_CREDENTIALS_PSW} | docker login -u ${DOCKER_HUB_CREDENTIALS_USR} --password-stdin"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-frontend:${IMAGE_TAG}"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-frontend:latest"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-auth:${IMAGE_TAG}"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-auth:latest"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-gateway:${IMAGE_TAG}"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-gateway:latest"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-metrics:${IMAGE_TAG}"
                sh "docker push ${DOCKER_HUB_USERNAME}/devflow-metrics:latest"
            }
        }

        stage('Deploy') {
            steps {
                echo '🚀 Deploying with Docker Compose...'
                sh 'docker-compose down --remove-orphans'
                sh 'docker-compose pull'
                sh 'docker-compose up -d --build'
                sh 'docker-compose ps'
            }
        }

        stage('Health Check') {
            steps {
                echo '🏥 Running health checks...'
                sh 'sleep 15'
                sh 'curl -f http://localhost/api/health || exit 1'
                echo '✅ All services healthy!'
            }
        }
    }

    post {
        success {
            echo '✅ Pipeline completed successfully!'
        }
        failure {
            echo '❌ Pipeline failed!'
            sh 'docker-compose logs --tail=50'
        }
        always {
            sh 'docker logout'
        }
    }
}
