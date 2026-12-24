# EduMastery
A site where you can learn seamlessly.

https://github.com/user-attachments/assets/07788de5-deae-4e10-88b5-ac4d774b4803

## Table of Contents
- [Introduction](#introduction)
- [Technologies](#technologies)
- [Installation](#installation)
- [Usage](#usage)

## Introduction
Edu-mastery-app is a platform designed to provide a seamless learning experience through video content. The application enables users to access educational content efficiently and enjoyably.


## Technologies
The project leverages a modern tech stack to deliver a robust and scalable learning platform:

- **Frontend**
  - TypeScript
  - Next.js
  - Tailwind CSS
  - React

- **Backend**
  - Express.js
  - Node.js
  - PostgreSQL
  - Prisma ORM

- **Authentication**
  - NextAuth
  - Google OAuth

- **Cloud Services**
  - AWS S3 for video and file storage

## Prerequisites
Before you begin, ensure you have the following installed:
- Node.js 24 LTS (the Next.js client requires at least Node.js 20.9)
- npm (v8 or later)
- PostgreSQL database

---

## Installation
To install and set up the project locally, follow these steps:

1. Clone the repository:
    ```sh
    git clone https://github.com/Harbinder04/Edu-mastery-app.git
    ```
2. Navigate to the project directory:
    ```sh
    cd Edu-mastery-app
    ```
---
## Usage

### Environment setup

The root [`example.env`](example.env) is a reference; the app does not load it. From the repository root, copy the templates to each package's `.env` file (`-i` prompts before overwriting):

```sh
cp -i client/.env.example client/.env
cp -i db/.env.example db/.env
cp -i uploaderService/.env.example uploaderService/.env
cp -i watchService/.env.example watchService/.env
```

| Where | What to fill in |
| --- | --- |
| `client/.env` | `DATABASE_URL`, `NEXTAUTH_URL`, and `JWT_SECRET` for the database and sessions. Fill in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if using Google sign-in. |
| `db/.env` | `DATABASE_URL` for Prisma CLI commands. |
| `uploaderService/.env` | `DATABASE_URL` for saving courses. `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_BUCKET_NAME` for S3 uploads. Local `PORT=8080`. |
| `watchService/.env` | `DATABASE_URL` for the course library and playback. `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_BUCKET` for signing video URLs. Local `PORT=8082`. |

- **PostgreSQL:** Use the same database URL in all four files. Replace the example credentials with a valid database role and password.
- **Authentication:** Generate `JWT_SECRET` with `openssl rand -hex 32` and keep the value stable between restarts. This app explicitly reads `JWT_SECRET`. Set `NEXTAUTH_URL` to the browser-facing client URL. For local Google sign-in, register `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI in Google Cloud.
- **S3:** Use the same physical bucket and its region in both services. The uploader reads `AWS_BUCKET_NAME`, and the watch service reads `AWS_BUCKET`. Keep real credentials in the untracked `.env` files, never in the examples.

### Run locally

From the repository root, generate the Prisma client and apply the checked-in migrations to your local database:

```sh
(cd db && npm ci && npx prisma generate && npx prisma migrate deploy)
```

Then run each of these in a separate terminal, also from the repository root:

```sh
(cd client && npm ci && npm run dev)
(cd uploaderService && npm ci && node --env-file=.env index.js)
(cd watchService && npm ci && node --env-file=.env index.js)
```

Open `http://localhost:3000`. The browser client currently calls the uploader on `http://localhost:8080` and the watch service on `http://localhost:8082`; changing a service's port alone will not update those client URLs.

### Optional Kafka and transcoding

Direct upload and playback do not require Kafka. The uploader's `/publish` route and the optional transcoding worker use the `KAFKA_*` settings in their templates. Set `KAFKA_BROKERS` to a single `host:port`, and use the SASL mechanism and credentials from your broker. The shared Kafka client reads `ca.pem`, `service.key`, and `service.cert` from the process's working directory. It does not read `KAFKA_SSL_*_PATH` variables.

[`transcoding/.env.example`](transcoding/.env.example) documents the intended worker settings. The current transcoding entry point has startup errors, so copying that template alone will not start the worker. The three commands above are for the direct-upload and playback flow only.
