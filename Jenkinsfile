pipeline {
    agent any

    tools {
        // Manage Jenkins > Tools > NodeJS installations (name must match)
        nodejs 'node-20'
    }

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    environment {
        APP_NAME       = 'ecommerce-app'
        APP_VERSION    = "1.0.${env.BUILD_NUMBER}"

        // ---- Nexus (change to your server) ----
        NEXUS_URL      = 'http://nexus.example.com:8081'
        NEXUS_NPM_REPO = 'npm-group'        // npm proxy/group repo for dependencies
        NEXUS_RAW_REPO = 'ecommerce-raw'    // raw (hosted) repo for the build artifact

        // Username/password credential in Jenkins -> NEXUS_USR / NEXUS_PSW
        NEXUS          = credentials('nexus-credentials')

        // ---- Deployment target ----
        DEPLOY_HOST    = 'web01.example.com'
        DEPLOY_USER    = 'deploy'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install dependencies') {
            steps {
                // Dependencies are pulled through the Nexus npm proxy
                sh 'npm ci --registry="$NEXUS_URL/repository/$NEXUS_NPM_REPO/"'
            }
        }

        stage('Lint') {
            steps {
                sh 'npm run lint'
            }
        }

        stage('Unit tests + coverage') {
            steps {
                sh 'npm run test:coverage'
            }
            post {
                always {
                    archiveArtifacts artifacts: 'coverage/lcov.info', allowEmptyArchive: true
                }
            }
        }

        stage('SonarQube analysis') {
            environment {
                // Manage Jenkins > Tools > SonarQube Scanner installations
                SCANNER_HOME = tool 'sonar-scanner'
            }
            steps {
                // 'sonarqube' = server name in Manage Jenkins > System > SonarQube servers
                withSonarQubeEnv('sonarqube') {
                    sh '''
                        "$SCANNER_HOME/bin/sonar-scanner" \
                          -Dsonar.projectVersion="$APP_VERSION"
                    '''
                }
            }
        }

        stage('Quality Gate') {
            steps {
                // Needs a SonarQube webhook -> http://<jenkins>/sonarqube-webhook/
                timeout(time: 10, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Package') {
            steps {
                sh 'tar -czf "${APP_NAME}-${APP_VERSION}.tgz" -C dist .'
                archiveArtifacts artifacts: '*.tgz', fingerprint: true
            }
        }

        stage('Publish to Nexus') {
            steps {
                sh '''
                    curl --fail --silent --show-error \
                      -u "$NEXUS_USR:$NEXUS_PSW" \
                      --upload-file "${APP_NAME}-${APP_VERSION}.tgz" \
                      "$NEXUS_URL/repository/$NEXUS_RAW_REPO/$APP_NAME/$APP_VERSION/${APP_NAME}-${APP_VERSION}.tgz"
                '''
            }
        }

        stage('Deploy from Nexus') {
            when {
                branch 'main'
            }
            steps {
                // The target server downloads the artifact from Nexus itself (deploy.sh),
                // using a read-only Nexus account stored in /etc/ecommerce-app/deploy.env
                sshagent(credentials: ['deploy-ssh-key']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=accept-new "$DEPLOY_USER@$DEPLOY_HOST" \
                          "bash -s -- $APP_VERSION" < deploy.sh
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "Published ${APP_NAME} ${APP_VERSION} to Nexus"
        }
        failure {
            echo 'Pipeline failed - check the failing stage above'
        }
        cleanup {
            cleanWs()
        }
    }
}
