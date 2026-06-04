# 🚀 MERN Stack App with Local Orchestrator Automation

> **WARNING:** This project is a learning playground. The code might look like a beautiful mess, but it works! 😂 *Make sure you know what you are doing before tweaking the core components.*

This repository contains a **Sample Managing Web Application** built using the MERN stack. To bridge the gap between traditional development and **DevOps automation**, this project is designed to be deployed locally and exposed seamlessly to the internet using NGROK. 

Every specific folder contains its own corresponding documentation and troubleshooting guide to help you set up individual layers.

---

## 🛠 Architectural & Routing Flow

Before firing up the application, please understand the authentication and access gate matrix designed for this system:

```text
[ / ] or [ /home ] ──> [ /login ] ──> [ /gate ] ──> [ /dashboard ]

/home: The default public interface.

    /login: User authentication terminal.

    /gate: Verification and secure proxy layer.

    /dashboard: The restricted administration control panel.
```
💻 Manual Execution Specifications

If you choose to run each service manually, you must open three separate terminal windows and execute the following configuration parameters:
1. Frontend Layer (React + Vite)

    Directory: /frontend

    Port: Localhost 5173

    Command:
```bash
npm run dev
```

### 2. Backend API Layer (Node.js + Express)
*   **Directory:** `/backend`
*   **Port:** Localhost `4000`
*   **Command:**
```bash
npm start
```

### 3. Network Proxy Layer (NGROK Tunneling)
*   **Prerequisite:** Ensure your `ngrok.yml` configuration file maps tunnels for both port `5173` and `4000`.
*   **Command:**
```bash
ngrok start --all
```

---

## 🤖 Road to DevOps: Desktop Orchestrator Automation

To eliminate the hassle of manually opening multiple terminals, injecting `.env` profiles, and running scripts step-by-step, this project now supports **One-Click Desktop Orchestration** via a custom native desktop controller app.

### How the Automation Tool Works:
1.  **Environment Syncing:** The desktop tool reads configuration definitions dynamically from a localized text file (`command.txt` or `.env`).
2.  **RAM Injection:** Variables are injected isolatedly into the running process memory to prevent data leakage.
3.  **Process Management:** It safely triggers the backend pipeline (`cmd.exe /c npm start`), capturing standard output (*stdout*) and standard error (*stderr*) streams into a real-time monitor log GUI without freezing the operating system.

This automation setup reflects how modern CI/CD agents and configuration management tools (like Jenkins, GitLab Runners, or Ansible) isolate and orchestrate live environments on target infrastructure.

---

## 👥 Sub-Module / Projects Inside
*   **Check_Anggota_Koperasi**: A dedicated core feature branch/module designed to manage, validate, and audit cooperative member status data within the ecosystem.