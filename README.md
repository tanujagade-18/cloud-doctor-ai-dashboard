# ☁️ Cloud Doctor – AWS Infrastructure Monitoring & Incident Management Platform

A serverless AWS-based infrastructure monitoring and incident management platform that automatically discovers EC2 instances, monitors CPU utilization, detects critical conditions, sends email alerts, and stores monitoring history.

The project provides a web dashboard to visualize EC2 infrastructure health and monitoring activity. GitHub Actions automates the dashboard deployment to GitHub Pages.

## 🚀 Live Project

| Resource | Link |
|---|---|
| Live Dashboard | https://tanujagade-18.github.io/cloud-doctor-ai-dashboard/ |
| GitHub Repository | https://github.com/tanujagade-18/cloud-doctor-ai-dashboard |
| AWS Region | Asia Pacific (Mumbai) – `ap-south-1` |

## 🎯 Project Objectives

- Automatically discover running EC2 instances using resource tags.
- Retrieve actual CPU utilization metrics from Amazon CloudWatch.
- Classify instance health into HEALTHY, WARNING, and CRITICAL.
- Send email notifications for critical CPU utilization through Amazon SNS.
- Maintain monitoring history in Amazon DynamoDB.
- Prevent repeated critical notifications using an alert cooldown mechanism.
- Provide a web dashboard with instance information and monitoring history.
- Automate dashboard deployment using GitHub Actions.

## 🏗️ Architecture

### Architecture Overview

```mermaid
flowchart TD
    A[EventBridge Scheduler<br/>Every 5 Minutes] --> B[Monitoring Lambda]
    B --> C[EC2 Discovery<br/>CloudDoctor=enabled]
    B --> D[Amazon CloudWatch<br/>CPU Metrics]
    B --> E{CPU Classification}
    E -->|Below 60%| F[HEALTHY]
    E -->|60% to below 80%| G[WARNING]
    E -->|80% or above| H[CRITICAL]
    F --> I[DynamoDB Alert History]
    G --> I
    H --> J[DynamoDB Cooldown Check]
    J --> K[Amazon SNS Email Alert]
    J --> I
    L[Dashboard Frontend<br/>GitHub Pages] --> M[Amazon API Gateway]
    M --> N[Dashboard API Lambda]
    N --> O[EC2 Instance Discovery]
    N --> P[DynamoDB Monitoring History]
    O --> Q[Dashboard Data]
    P --> Q
    Q --> L
    R[GitHub Push to main] --> S[GitHub Actions CI/CD]
    S --> L
```

### Monitoring Workflow

1. EC2 instances are tagged with `CloudDoctor=enabled`.
2. EventBridge Scheduler invokes the monitoring Lambda every 5 minutes.
3. Lambda discovers all eligible running EC2 instances.
4. Lambda retrieves CPU utilization metrics from CloudWatch.
5. CPU usage is classified into HEALTHY, WARNING, or CRITICAL.
6. Critical alerts are published through Amazon SNS, subject to the cooldown check.
7. Monitoring results are stored in DynamoDB.
8. The dashboard API retrieves instance information and monitoring history.
9. The frontend displays the latest information.
10. GitHub Actions deploys frontend changes automatically when updates are pushed to `main`.

## 🛠️ Technologies & AWS Services Used

| Technology / Service | Implementation |
|---|---|
| Amazon EC2 | Instances monitored by the platform |
| Amazon CloudWatch | CPU metrics and CPU alarms |
| AWS Lambda | Monitoring automation and dashboard API |
| Amazon SNS | Critical email notifications |
| Amazon DynamoDB | Monitoring history and alert cooldown |
| Amazon EventBridge Scheduler | Automated monitoring every 5 minutes |
| Amazon API Gateway | Dashboard API endpoint |
| AWS IAM | Service roles and permissions |
| Python | Lambda application logic |
| Boto3 | Python SDK for AWS |
| HTML | Dashboard structure |
| CSS | Responsive dashboard styling |
| JavaScript | API integration and dynamic dashboard updates |
| GitHub | Source code repository |
| GitHub Actions | CI/CD automation |
| GitHub Pages | Static dashboard hosting |

## 📡 EC2 Instance Discovery

The monitoring system does not depend on a manually maintained list of EC2 instance IDs.

It discovers running instances using the following tag:

```text
Key:   CloudDoctor
Value: enabled
```

For each discovered instance, the system retrieves:

- Instance Name
- Instance ID
- Private IP Address
- Instance State
- CPU Utilization

This makes the monitoring system easier to extend when additional eligible EC2 instances are added.

## 📊 CPU Monitoring & Classification

The monitoring Lambda uses the following thresholds:

| CPU Utilization | Status | Action |
|---|---|---|
| Below 60% | HEALTHY | Store monitoring record |
| 60% to below 80% | WARNING | Store monitoring record |
| 80% or above | CRITICAL | Check cooldown and send SNS alert if eligible |

### Monitoring Modes

**REAL_MONITORING**

- Retrieves actual CPU utilization from CloudWatch.
- Runs automatically through EventBridge Scheduler.
- Stores actual monitoring results in DynamoDB.

**SIMULATION**

- Allows controlled testing with manually supplied CPU values.
- Example values: 30%, 65%, and 95%.
- Validates the HEALTHY, WARNING, and CRITICAL classification logic.
- Simulated CPU values do not change the actual EC2 CPU utilization.

## 🔔 Alert Management

Amazon SNS is integrated with the monitoring Lambda.

When an instance reaches CRITICAL status:

1. Lambda checks the instance's last alert time in DynamoDB.
2. It verifies whether the 30-minute cooldown has expired.
3. If eligible, Lambda publishes an alert through SNS.
4. The subscribed email address receives the notification.
5. Alert details and notification status are stored in DynamoDB.

The cooldown mechanism helps prevent repeated email notifications for the same instance.

## 🗄️ DynamoDB Tables

### 1. CloudDoctorAlerts

Stores per-instance alert cooldown information.

- Partition key: `instance_id`
- Stores the last alert timestamp.
- Used to control repeated critical notifications.

### 2. CloudDoctorAlertHistory

Stores monitoring records for discovered EC2 instances.

- Partition key: `instance_id`
- Sort key: `alert_time`
- Stores CPU usage, status, monitoring mode, alert status, and instance information.

## 🌐 Dashboard Features

The dashboard provides:

- Total monitored instance count.
- HEALTHY, WARNING, and CRITICAL summary counts.
- Automatic EC2 instance discovery.
- Instance name and ID.
- Private IP and instance state.
- CPU utilization and health status.
- Monitoring mode and alert status.
- Latest monitoring timestamp.
- Monitoring history for multiple instances.
- Manual dashboard refresh.
- Automatic dashboard refresh every 60 seconds.
- Responsive desktop and mobile layout.

### Dashboard API

API Gateway exposes the following endpoint:

```text
GET /dashboard
```

The dashboard API Lambda retrieves instance information and recent monitoring history from EC2 and DynamoDB.

## ☁️ CloudWatch Alarms

Two EC2 CPU alarms were configured:

| Alarm | Threshold |
|---|---|
| CloudDoctor-EC2-1-High-CPU | CPU >= 80% |
| CloudDoctor-EC2-2-High-CPU | CPU >= 80% |

Configuration:

- Namespace: `AWS/EC2`
- Metric: `CPUUtilization`
- Statistic: Average
- Period: 5 minutes
- Threshold: 80%

The alarms are configured without notification actions. Critical email notifications are handled by the monitoring Lambda and SNS integration.

## 🔄 CI/CD Pipeline

GitHub Actions automates deployment of the static dashboard to GitHub Pages.

### Deployment Process

1. Update dashboard source files.
2. Commit and push changes to the `main` branch.
3. GitHub Actions workflow starts automatically.
4. Repository files are checked out.
5. GitHub Pages artifact is generated.
6. The updated dashboard is deployed.

Workflow location:

```text
.github/workflows/deploy.yml
```

## 📁 Repository Structure

```text
cloud-doctor-ai-dashboard/
│
├── index.html
├── style.css
├── script.js
├── README.md
│
└── .github/
    └── workflows/
        └── deploy.yml
```

## 🧪 Testing & Validation

| Test | Expected Result |
|---|---|
| Simulated CPU: 30% | HEALTHY |
| Simulated CPU: 65% | WARNING |
| Simulated CPU: 95% | CRITICAL |
| Critical status with expired cooldown | SNS email notification |
| Critical status within cooldown | Duplicate notification prevented |
| Empty Lambda test event `{}` | Real CloudWatch CPU monitoring |
| Eligible running EC2 instance | Automatically discovered |
| Dashboard API request | Instance details and history returned |
| Dashboard manual refresh | Latest API response displayed |
| Push to main branch | GitHub Actions deployment triggered |

## 🔐 IAM & Security

- IAM roles provide service-specific permissions to Lambda functions.
- Monitoring Lambda uses permissions for EC2 discovery, CloudWatch metrics, SNS publishing, and DynamoDB operations.
- Dashboard API Lambda uses permissions for EC2 discovery and DynamoDB queries.
- EC2 discovery uses the `CloudDoctor=enabled` tag.
- No AWS access keys or secret credentials are stored in the frontend repository.

**Security consideration:** The current dashboard API does not have authentication configured. Authentication and appropriate access controls should be considered before using the platform in a production environment.

## 💡 Key Learning Outcomes

This hands-on project provided practical experience with:

- EC2 infrastructure monitoring.
- CloudWatch CPU metrics and alarms.
- AWS Lambda and Python automation.
- Boto3 and AWS service integration.
- IAM roles and permissions.
- SNS email alert notifications.
- DynamoDB data storage and cooldown logic.
- EventBridge scheduled automation.


## 📸 Project Screenshots

Screenshots documenting the AWS infrastructure, monitoring configuration, serverless backend, dashboard, and CI/CD deployment are available below.

| Section | Documentation |
|---|---|
| EC2 Infrastructure | [View EC2 Screenshots](screenshots/01-ec2/) |
| CloudWatch Monitoring | [View CloudWatch Screenshots](screenshots/02-cloudwatch/) |
| AWS Lambda | [View Lambda Screenshots](screenshots/03-lambda/) |
| SNS Notifications | [View SNS Screenshots](screenshots/04-sns/) |
| DynamoDB | [View DynamoDB Screenshots](screenshots/05-dynamodb/) |
| EventBridge Scheduler | [View EventBridge Screenshots](screenshots/06-eventbridge/) |
| API Gateway | [View API Gateway Screenshots](screenshots/07-api-gateway/) |
| Live Dashboard | [View Dashboard Screenshots](screenshots/08-dashboard/) |
| GitHub Actions CI/CD | [View CI/CD Screenshots](screenshots/09-github-actions/)
